import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/session";
import { createMemoryAction, duplicateMemoryAction, setMemoryStatusAction } from "@/lib/actions/admin";
import { Icon } from "@/components/Icon";
import type { Locale } from "@/i18n/config";

export default async function AdminMemories({ searchParams }: { searchParams: Promise<{ archivados?: string }> }) {
  await requireAdmin();
  const t = await getTranslations("admin");
  const tm = await getTranslations("memory");
  const locale = (await getLocale()) as Locale;
  const showArchived = (await searchParams).archivados === "1";
  const db = getDb();
  const mems = db.select().from(schema.memories).orderBy(asc(schema.memories.number)).all();
  const trs = db.select().from(schema.memoryTranslations).all();
  const mss = db.select().from(schema.milestones).all();
  const counts = new Map(
    db
      .select({ m: schema.userMemories.memoryId, c: sql<number>`count(*)` })
      .from(schema.userMemories)
      .where(eq(schema.userMemories.isDemo, false))
      .groupBy(schema.userMemories.memoryId)
      .all()
      .map((r) => [r.m, r.c]),
  );
  const rows = mems.filter((m) => showArchived || m.status !== "archived");
  const chip = { active: "bg-moss-100 text-moss", inactive: "bg-sun-100 text-navy", archived: "bg-stone-200 text-stone" } as const;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">{t("memories.title")}</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={showArchived ? "/admin/recuerdos" : "/admin/recuerdos?archivados=1"} className="rounded-full border border-navy-100 bg-white px-4 py-2 text-sm font-bold">
            {t("memories.showArchived")}: {showArchived ? "✓" : "—"}
          </Link>
          <form action={createMemoryAction}>
            <button className="inline-flex items-center gap-1.5 rounded-full bg-sun px-4 py-2 text-sm font-extrabold">
              <Icon name="plus" size={16} /> {t("memories.new")}
            </button>
          </form>
        </div>
      </div>
      <ul className="mt-5 space-y-3">
        {rows.map((m) => {
          const tr = trs.find((x) => x.memoryId === m.id && x.locale === locale) ?? trs.find((x) => x.memoryId === m.id);
          const ms = mss.find((x) => x.memoryId === m.id);
          return (
            <li key={m.id} className="rounded-2xl bg-white p-4 shadow-[var(--shadow-soft)]" data-testid={`admin-memory-${m.slug}`}>
              <div className="flex flex-wrap items-start gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/illustrations/${m.illustration}.svg`} alt="" width={56} height={56} className="h-14 w-14 flex-none rounded-xl bg-navy-50" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-navy-500">
                    {String(m.number).padStart(2, "0")} · {m.placeName} · {tm(`category.${m.category}`)} · {tm(`rarity.${m.rarity}`)}
                  </p>
                  <p className="font-display font-extrabold">{tr?.title ?? m.slug}</p>
                  <p className="mt-1 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className={`rounded-full px-2 py-0.5 ${chip[m.status]}`} data-testid="admin-status">{t(`memories.status.${m.status}`)}</span>
                    {ms && !m.isBonus && <span className="rounded-full bg-navy-50 px-2 py-0.5">{t("memories.radius")}: {ms.radiusM} m</span>}
                    <span className="rounded-full bg-navy-50 px-2 py-0.5">{t("memories.collects")}: {counts.get(m.id) ?? 0}</span>
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 border-t border-navy-50 pt-3">
                <Link href={`/admin/recuerdos/${m.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3.5 py-2 text-sm font-bold text-white" data-testid={`admin-edit-${m.slug}`}>
                  <Icon name="edit" size={15} /> {t("memories.edit")}
                </Link>
                {m.status !== "archived" && (
                  <form action={setMemoryStatusAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="status" value={m.status === "active" ? "inactive" : "active"} />
                    <button className="rounded-full border border-navy-100 px-3.5 py-2 text-sm font-bold" data-testid={`admin-toggle-${m.slug}`}>
                      {m.status === "active" ? t("memories.deactivate") : t("memories.activate")}
                    </button>
                  </form>
                )}
                <form action={duplicateMemoryAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <button className="inline-flex items-center gap-1.5 rounded-full border border-navy-100 px-3.5 py-2 text-sm font-bold">
                    <Icon name="copy" size={15} /> {t("memories.duplicate")}
                  </button>
                </form>
                <form action={setMemoryStatusAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="status" value={m.status === "archived" ? "inactive" : "archived"} />
                  <button className="inline-flex items-center gap-1.5 rounded-full border border-navy-100 px-3.5 py-2 text-sm font-bold text-navy-700">
                    <Icon name="archive" size={15} /> {m.status === "archived" ? t("memories.unarchive") : t("memories.archive")}
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
