import "server-only";
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Locale } from "@/i18n/config";
import { computeProgress, type CatalogItem, type Progress } from "@/lib/collection/progress";
import { demoEnabled } from "@/lib/auth/session";
import type { QuizQuestion } from "@/db/schema";

export const COLLECTION_SLUG = "camino-frances-sarria-santiago";

export type Availability = "available" | "inactive" | "not_yet_active" | "expired" | "bonus";

export type PhotoView = {
  id: number;
  src: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  caption: string;
};

export type MemoryView = {
  id: number;
  slug: string;
  number: number;
  total: number;
  category: "heritage" | "symbols" | "history";
  rarity: "common" | "special" | "legendary";
  illustration: string;
  extraType: string;
  isMain: boolean;
  isBonus: boolean;
  bonusThreshold: number | null;
  placeName: string;
  locality: { id: number; slug: string; name: string; stage: number; lat: number; lon: number; kmToSantiago: number | null };
  milestone: {
    id: number;
    lat: number;
    lon: number;
    radiusM: number;
    requiredCount: number;
    points: { lat: number; lon: number; radiusM: number | null; label: string }[];
  } | null;
  availability: Availability;
  title: string;
  teaser: string;
  unlockHint: string;
  extraTitle: string;
  owned: boolean;
  collectedAt: number | null;
  collectedTimes: number;
  collectedIsDemo: boolean;
  /** First photo (shown even when locked, as an appetiser in grayscale). */
  cover: PhotoView | null;
};

export type MemoryContent = {
  story: string;
  curiosities: string[];
  extraBody: string;
  quiz: QuizQuestion[] | null;
  recommendation: string;
  photos: PhotoView[];
};

function pickTranslation<T extends { locale: string }>(rows: T[], locale: Locale): T | undefined {
  return rows.find((r) => r.locale === locale) ?? rows.find((r) => r.locale === "es") ?? rows[0];
}

function milestoneAvailability(m: typeof schema.milestones.$inferSelect | undefined, now: number): Availability {
  if (!m || m.status !== "active") return "inactive";
  if (m.activeFrom != null && now < m.activeFrom) return "not_yet_active";
  if (m.activeUntil != null && now > m.activeUntil) return "expired";
  return "available";
}

/** Owned collects visible to the user. Demo collects disappear when demo mode is disabled. */
export function userCollects(userId: number) {
  const db = getDb();
  const where = demoEnabled()
    ? eq(schema.userMemories.userId, userId)
    : and(eq(schema.userMemories.userId, userId), eq(schema.userMemories.isDemo, false));
  return db.select().from(schema.userMemories).where(where).orderBy(asc(schema.userMemories.collectedAt)).all();
}

export function getCollectionId(): number {
  const c = getDb().select().from(schema.collections).where(eq(schema.collections.slug, COLLECTION_SLUG)).get();
  if (!c) throw new Error("Collection not seeded. Run: npm run seed");
  return c.id;
}

/** Full catalogue for one user, ordered by collection number. */
export function getAlbum(userId: number, locale: Locale): { memories: MemoryView[]; progress: Progress } {
  const db = getDb();
  const now = Date.now();
  const collectionId = getCollectionId();
  const mems = db
    .select()
    .from(schema.memories)
    .where(eq(schema.memories.collectionId, collectionId))
    .orderBy(asc(schema.memories.number))
    .all();
  const ids = mems.map((m) => m.id);
  const trs = ids.length ? db.select().from(schema.memoryTranslations).where(inArray(schema.memoryTranslations.memoryId, ids)).all() : [];
  const locs = db.select().from(schema.localities).all();
  const mss = ids.length
    ? db
        .select()
        .from(schema.milestones)
        .where(and(inArray(schema.milestones.memoryId, ids), ne(schema.milestones.status, "archived")))
        .all()
    : [];
  const allMs = ids.length ? db.select().from(schema.milestones).where(inArray(schema.milestones.memoryId, ids)).all() : [];
  const pts = allMs.length
    ? db.select().from(schema.milestonePoints).where(inArray(schema.milestonePoints.milestoneId, allMs.map((m) => m.id))).all()
    : [];
  const covers = ids.length
    ? db
        .select()
        .from(schema.photos)
        .where(and(inArray(schema.photos.memoryId, ids), eq(schema.photos.active, true)))
        .orderBy(asc(schema.photos.sortOrder), asc(schema.photos.id))
        .all()
    : [];
  const owned = userCollects(userId);

  const byMemory = new Map<number, typeof owned>();
  for (const o of owned) byMemory.set(o.memoryId, [...(byMemory.get(o.memoryId) ?? []), o]);

  const visible = mems.filter((m) => m.status !== "archived" || byMemory.has(m.id));
  const total = visible.length;

  const views: MemoryView[] = visible.map((m) => {
    const tr = pickTranslation(trs.filter((t) => t.memoryId === m.id), locale);
    const loc = locs.find((l) => l.id === m.localityId)!;
    // Prefer an active milestone; otherwise the first non-archived one.
    const candidates = mss.filter((x) => x.memoryId === m.id);
    const ms = candidates.find((x) => milestoneAvailability(x, now) === "available") ?? candidates[0];
    const mine = byMemory.get(m.id) ?? [];
    const cover = covers.find((p) => p.memoryId === m.id);
    let availability: Availability = m.isBonus ? "bonus" : milestoneAvailability(ms, now);
    if (m.status !== "active" && !m.isBonus) availability = "inactive";
    return {
      id: m.id,
      slug: m.slug,
      number: m.number,
      total,
      category: m.category,
      rarity: m.rarity,
      illustration: m.illustration,
      extraType: m.extraType,
      isMain: m.isMain,
      isBonus: m.isBonus,
      bonusThreshold: m.bonusThreshold,
      placeName: m.placeName,
      locality: {
        id: loc.id,
        slug: loc.slug,
        name: loc.name,
        stage: loc.stage,
        lat: loc.lat,
        lon: loc.lon,
        kmToSantiago: loc.kmToSantiago,
      },
      milestone: ms
        ? {
            id: ms.id,
            lat: ms.lat,
            lon: ms.lon,
            radiusM: ms.radiusM,
            requiredCount: ms.requiredCount,
            points: pts
              .filter((p) => p.milestoneId === ms.id)
              .map((p) => ({ lat: p.lat, lon: p.lon, radiusM: p.radiusM, label: p.label })),
          }
        : null,
      availability,
      title: tr?.title ?? m.slug,
      teaser: tr?.teaser ?? "",
      unlockHint: tr?.unlockHint ?? "",
      extraTitle: tr?.extraTitle ?? "",
      owned: mine.length > 0,
      collectedAt: mine.length ? Math.min(...mine.map((o) => o.collectedAt)) : null,
      collectedTimes: mine.length,
      collectedIsDemo: mine.length > 0 && mine.every((o) => o.isDemo),
      cover: cover ? toPhotoView(cover, locale) : null,
    };
  });

  const catalog: CatalogItem[] = views.map((v) => ({
    id: v.id,
    slug: v.slug,
    number: v.number,
    category: v.category,
    localityId: v.locality.id,
    stage: v.locality.stage,
    isMain: v.isMain,
    isBonus: v.isBonus,
    available: v.availability === "available",
  }));
  const progress = computeProgress(
    catalog,
    owned.map((o) => ({ memoryId: o.memoryId, collectedAt: o.collectedAt })),
  );
  return { memories: views, progress };
}

function toPhotoView(p: typeof schema.photos.$inferSelect, locale: Locale): PhotoView {
  return {
    id: p.id,
    src: p.src,
    width: p.width,
    height: p.height,
    author: p.author,
    license: p.license,
    licenseUrl: p.licenseUrl,
    sourceUrl: p.sourceUrl,
    caption: p.caption?.[locale] ?? p.caption?.es ?? "",
  };
}

/** Full content. Only call it for memories the user owns (the API never leaks locked content). */
export function getMemoryContent(memoryId: number, locale: Locale): MemoryContent {
  const db = getDb();
  const trs = db.select().from(schema.memoryTranslations).where(eq(schema.memoryTranslations.memoryId, memoryId)).all();
  const tr = pickTranslation(trs, locale);
  const ph = db
    .select()
    .from(schema.photos)
    .where(and(eq(schema.photos.memoryId, memoryId), eq(schema.photos.active, true)))
    .orderBy(asc(schema.photos.sortOrder), asc(schema.photos.id))
    .all();
  return {
    story: tr?.story ?? "",
    curiosities: tr?.curiosities ?? [],
    extraBody: tr?.extraBody ?? "",
    quiz: tr?.quiz ?? null,
    recommendation: tr?.recommendation ?? "",
    photos: ph.map((p) => toPhotoView(p, locale)),
  };
}

/** Appetiser for locked memories: first sentences of the story and one curiosity. */
export function getMemoryPreview(memoryId: number, locale: Locale): { storyStart: string; curiosity: string | null } {
  const db = getDb();
  const trs = db.select().from(schema.memoryTranslations).where(eq(schema.memoryTranslations.memoryId, memoryId)).all();
  const tr = pickTranslation(trs, locale);
  const story = tr?.story ?? "";
  const sentences = story.split(/(?<=[.!?])\s+/);
  let start = "";
  for (const s of sentences) {
    if ((start + " " + s).trim().length > 170 && start) break;
    start = (start + " " + s).trim();
  }
  return { storyStart: start.replace(/[.,;:!?…]+$/, ""), curiosity: tr?.curiosities?.[0] ?? null };
}

export function getAllPhotosForCredits(locale: Locale) {
  const db = getDb();
  const rows = db
    .select({ photo: schema.photos, memory: schema.memories })
    .from(schema.photos)
    .innerJoin(schema.memories, eq(schema.memories.id, schema.photos.memoryId))
    .where(and(eq(schema.photos.active, true), ne(schema.memories.status, "archived")))
    .orderBy(asc(schema.memories.number), asc(schema.photos.sortOrder))
    .all();
  const trs = db.select().from(schema.memoryTranslations).all();
  return rows.map((r) => ({
    ...toPhotoView(r.photo, locale),
    memoryTitle: pickTranslation(trs.filter((t) => t.memoryId === r.memory.id), locale)?.title ?? r.memory.slug,
    memoryNumber: r.memory.number,
  }));
}

export function getLocalities() {
  return getDb().select().from(schema.localities).orderBy(asc(schema.localities.stage)).all();
}

export function lastRealCollectWithMilestone(userId: number) {
  const db = getDb();
  return db
    .select({ at: schema.userMemories.collectedAt, lat: schema.milestones.lat, lon: schema.milestones.lon, radiusM: schema.milestones.radiusM })
    .from(schema.userMemories)
    .innerJoin(schema.milestones, eq(schema.milestones.id, schema.userMemories.milestoneId))
    .where(and(eq(schema.userMemories.userId, userId), eq(schema.userMemories.isDemo, false)))
    .orderBy(desc(schema.userMemories.collectedAt))
    .get();
}

export type CardInfo = {
  slug: string;
  number: number;
  total: number;
  title: string;
  placeName: string;
  illustration: string;
  rarity: "common" | "special" | "legendary";
  category: "heritage" | "symbols" | "history";
};

/** Minimal data to animate a freshly unlocked card. */
export function cardInfo(memoryId: number, locale: Locale): CardInfo | null {
  const db = getDb();
  const m = db.select().from(schema.memories).where(eq(schema.memories.id, memoryId)).get();
  if (!m) return null;
  const tr = pickTranslation(db.select().from(schema.memoryTranslations).where(eq(schema.memoryTranslations.memoryId, memoryId)).all(), locale);
  const total = db
    .select({ id: schema.memories.id })
    .from(schema.memories)
    .where(and(eq(schema.memories.collectionId, m.collectionId), ne(schema.memories.status, "archived")))
    .all().length;
  return {
    slug: m.slug,
    number: m.number,
    total,
    title: tr?.title ?? m.slug,
    placeName: m.placeName,
    illustration: m.illustration,
    rarity: m.rarity,
    category: m.category,
  };
}
