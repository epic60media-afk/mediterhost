import Link from "next/link";
import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { asc, eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/session";
import { locales, type Locale } from "@/i18n/config";
import { GeneralForm, LocationEditor, PhotosManager, RulesForm, TextsForm, type EditorTexts } from "@/components/admin/MemoryEditor";
import { Icon } from "@/components/Icon";

export default async function EditMemory({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ dup?: string }> }) {
  await requireAdmin();
  const t = await getTranslations("admin");
  const { id: idStr } = await params;
  const dup = (await searchParams).dup === "1";
  const id = Number(idStr);
  const db = getDb();
  const m = db.select().from(schema.memories).where(eq(schema.memories.id, id)).get();
  if (!m) notFound();
  const ms = db.select().from(schema.milestones).where(eq(schema.milestones.memoryId, id)).get();
  const points = ms ? db.select().from(schema.milestonePoints).where(eq(schema.milestonePoints.milestoneId, ms.id)).all() : [];
  const trs = db.select().from(schema.memoryTranslations).where(eq(schema.memoryTranslations.memoryId, id)).all();
  const photos = db.select().from(schema.photos).where(eq(schema.photos.memoryId, id)).orderBy(asc(schema.photos.sortOrder)).all();
  const localities = db.select().from(schema.localities).orderBy(asc(schema.localities.stage)).all();
  const others = db
    .select({ lat: schema.milestones.lat, lon: schema.milestones.lon, label: schema.milestones.slug })
    .from(schema.milestones)
    .where(ne(schema.milestones.memoryId, id))
    .all();
  const illustrations = fs
    .readdirSync(path.join(process.cwd(), "public/illustrations"))
    .filter((f) => f.endsWith(".svg"))
    .map((f) => f.replace(/\.svg$/, ""))
    .sort();
  const texts = Object.fromEntries(
    locales.map((l) => {
      const tr = trs.find((x) => x.locale === l);
      return [
        l,
        {
          title: tr?.title ?? "",
          teaser: tr?.teaser ?? "",
          story: tr?.story ?? "",
          curiosities: tr?.curiosities ?? [],
          extraTitle: tr?.extraTitle ?? "",
          extraBody: tr?.extraBody ?? "",
          quiz: tr?.quiz ?? null,
          recommendation: tr?.recommendation ?? "",
          unlockHint: tr?.unlockHint ?? "",
        },
      ];
    }),
  ) as EditorTexts;
  const title = trs.find((x) => x.locale === ("es" as Locale))?.title ?? m.slug;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/recuerdos" className="inline-flex items-center gap-1 text-sm font-bold text-navy-700">
            <Icon name="arrowLeft" size={16} /> {t("memories.title")}
          </Link>
          <h1 className="mt-1 font-display text-2xl font-extrabold">
            {String(m.number).padStart(2, "0")} · {title}
          </h1>
        </div>
        <Link href={`/recuerdo/${m.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-navy-100 bg-white px-4 py-2 text-sm font-bold">
          <Icon name="eye" size={16} /> {t("edit.preview")}
        </Link>
      </div>
      {dup && <p className="rounded-xl bg-sun-100 px-4 py-3 text-sm font-bold">{t("memories.duplicated")}</p>}
      <nav className="no-scrollbar sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto bg-navy-50/95 px-4 py-2 backdrop-blur">
        {[
          ["general", t("edit.tabGeneral")],
          ["location", t("edit.tabLocation")],
          ["rules", t("edit.tabRules")],
          ["texts", t("edit.tabTexts")],
          ["photos", t("edit.tabPhotos")],
        ].map(([k, l]) => (
          <a key={k} href={`#${k}`} className="flex-none rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm">
            {l}
          </a>
        ))}
      </nav>
      <GeneralForm
        m={{ id: m.id, slug: m.slug, number: m.number, category: m.category, rarity: m.rarity, localityId: m.localityId, placeName: m.placeName, illustration: m.illustration, extraType: m.extraType, isMain: m.isMain, isBonus: m.isBonus, bonusThreshold: m.bonusThreshold }}
        localities={localities.map((l) => ({ id: l.id, name: l.name, stage: l.stage }))}
        illustrations={illustrations}
      />
      {ms && !m.isBonus && (
        <LocationEditor
          memoryId={m.id}
          ms={{ lat: ms.lat, lon: ms.lon, radiusM: ms.radiusM, status: ms.status, repeatRule: ms.repeatRule, activeFrom: ms.activeFrom, activeUntil: ms.activeUntil, requiredCount: ms.requiredCount, points: points.map((p) => ({ label: p.label, lat: p.lat, lon: p.lon, radiusM: p.radiusM })) }}
          others={others}
        />
      )}
      {ms && (
        <RulesForm
          memoryId={m.id}
          isBonus={m.isBonus}
          ms={{ lat: ms.lat, lon: ms.lon, radiusM: ms.radiusM, status: ms.status, repeatRule: ms.repeatRule, activeFrom: ms.activeFrom, activeUntil: ms.activeUntil, requiredCount: ms.requiredCount, points: [] }}
        />
      )}
      <TextsForm memoryId={m.id} texts={texts} />
      <PhotosManager memoryId={m.id} photos={photos.map((p) => ({ id: p.id, src: p.src, width: p.width, height: p.height, author: p.author, license: p.license, licenseUrl: p.licenseUrl, sourceUrl: p.sourceUrl, caption: p.caption, sortOrder: p.sortOrder, active: p.active }))} />
    </div>
  );
}
