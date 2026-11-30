/**
 * Seed script — safe to run many times.
 *   npm run seed            → only inserts what is missing (never overwrites backoffice edits)
 *   npm run seed -- --reset → wipes the catalogue and collections and loads everything again
 *                             (asks for confirmation; add --yes to skip the question)
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { eq } from "drizzle-orm";
import { loadEnv } from "./lib";
loadEnv();
import { getDb, schema } from "../src/db";
import { COLLECTION, LOCALITIES, SITE_TEXTS } from "../src/content/localities";
import { MEMORIES } from "../src/content/memories";

type SeedPhoto = {
  key: string;
  memory: string;
  file: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  caption: Record<string, string>;
};

const DEFAULT_SETTINGS = { accuracyGoodM: "50", accuracyMaxM: "100", maxSpeedKmh: "30", maxAttemptsPerMinute: "6" };

async function confirmReset(): Promise<boolean> {
  if (process.argv.includes("--yes")) return true;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = await rl.question(
    "⚠️  --reset borrará TODOS los recuerdos, hitos, fotos del catálogo y las colecciones de los usuarios (los usuarios se mantienen).\nEscribe RESET para confirmar: ",
  );
  rl.close();
  return a.trim() === "RESET";
}

export function seed(log = console.log) {
  const db = getDb();
  const photosFile = path.resolve(process.cwd(), "src/content/photos.json");
  const photos: SeedPhoto[] = fs.existsSync(photosFile) ? JSON.parse(fs.readFileSync(photosFile, "utf8")) : [];
  let added = 0;

  db.transaction(() => {
    for (const l of LOCALITIES) {
      if (!db.select().from(schema.localities).where(eq(schema.localities.slug, l.slug)).get()) {
        db.insert(schema.localities).values({ ...l }).run();
        added++;
      }
    }
    let collection = db.select().from(schema.collections).where(eq(schema.collections.slug, COLLECTION.slug)).get();
    if (!collection) {
      db.insert(schema.collections).values(COLLECTION).run();
      collection = db.select().from(schema.collections).where(eq(schema.collections.slug, COLLECTION.slug)).get()!;
      added++;
    }
    const locs = db.select().from(schema.localities).all();

    for (const m of MEMORIES) {
      let mem = db.select().from(schema.memories).where(eq(schema.memories.slug, m.slug)).get();
      if (!mem) {
        const loc = locs.find((l) => l.slug === m.locality)!;
        db.insert(schema.memories)
          .values({
            slug: m.slug,
            collectionId: collection.id,
            number: m.number,
            category: m.category,
            rarity: m.rarity,
            localityId: loc.id,
            placeName: m.placeName,
            illustration: m.illustration,
            extraType: m.extraType,
            isMain: m.isMain,
            isBonus: m.isBonus ?? false,
            bonusThreshold: m.bonusThreshold ?? null,
            status: "active",
          })
          .run();
        mem = db.select().from(schema.memories).where(eq(schema.memories.slug, m.slug)).get()!;
        added++;
      }
      for (const locale of ["es", "en", "gl"] as const) {
        const exists = db
          .select()
          .from(schema.memoryTranslations)
          .all()
          .some((t) => t.memoryId === mem!.id && t.locale === locale);
        if (!exists) {
          const tr = m.tr[locale];
          db.insert(schema.memoryTranslations)
            .values({ memoryId: mem.id, locale, ...tr, quiz: tr.quiz ?? null })
            .run();
          added++;
        }
      }
      if (m.milestone) {
        const slug = `hito-${m.slug}`;
        if (!db.select().from(schema.milestones).where(eq(schema.milestones.slug, slug)).get()) {
          const id = Number(
            db
              .insert(schema.milestones)
              .values({ slug, memoryId: mem.id, lat: m.milestone.lat, lon: m.milestone.lon, radiusM: m.milestone.radiusM, status: "active" })
              .run().lastInsertRowid,
          );
          for (const p of m.milestone.points ?? [])
            db.insert(schema.milestonePoints).values({ milestoneId: id, label: p.label, lat: p.lat, lon: p.lon, radiusM: p.radiusM ?? null }).run();
          added++;
        }
      }
    }

    const mems = db.select().from(schema.memories).all();
    photos.forEach((p, i) => {
      if (db.select().from(schema.photos).where(eq(schema.photos.seedKey, p.key)).get()) return;
      const mem = mems.find((x) => x.slug === p.memory);
      if (!mem) return;
      db.insert(schema.photos)
        .values({
          memoryId: mem.id,
          src: `/photos/${p.file}`,
          width: p.width,
          height: p.height,
          author: p.author,
          license: p.license,
          licenseUrl: p.licenseUrl,
          sourceUrl: p.sourceUrl,
          caption: p.caption,
          sortOrder: i,
          seedKey: p.key,
        })
        .run();
      added++;
    });

    for (const [key, values] of Object.entries(SITE_TEXTS)) {
      for (const locale of ["es", "en", "gl"] as const) {
        const exists = db.select().from(schema.siteTexts).all().some((r) => r.key === key && r.locale === locale);
        if (!exists) {
          db.insert(schema.siteTexts).values({ key, locale, value: values[locale] }).run();
          added++;
        }
      }
    }
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      if (!db.select().from(schema.settings).where(eq(schema.settings.key, key)).get()) {
        db.insert(schema.settings).values({ key, value }).run();
        added++;
      }
    }
  });
  log(added ? `✔ Seed: ${added} elementos nuevos añadidos.` : "✔ Seed: todo estaba ya cargado (no se ha cambiado nada).");
  return added;
}

function reset() {
  const db = getDb();
  db.transaction(() => {
    db.delete(schema.userMemories).run();
    db.delete(schema.collectAttempts).run();
    db.delete(schema.photos).run();
    db.delete(schema.milestonePoints).run();
    db.delete(schema.milestones).run();
    db.delete(schema.memoryTranslations).run();
    db.delete(schema.memories).run();
    db.delete(schema.collections).run();
    db.delete(schema.localities).run();
    db.delete(schema.siteTexts).run();
    db.delete(schema.settings).run();
  });
  console.log("✔ Catálogo vaciado.");
}

async function main() {
  if (process.argv.includes("--reset")) {
    if (!(await confirmReset())) {
      console.log("Cancelado. No se ha borrado nada.");
      return;
    }
    reset();
  }
  seed();
}

if (process.argv[1]?.endsWith("seed.ts")) main();
