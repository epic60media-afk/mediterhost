import type { Metadata } from "next";
import Link from "next/link";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { getAlbum } from "@/lib/data/catalog";
import type { Locale } from "@/i18n/config";
import { CATEGORIES } from "@/lib/collection/progress";
import { ProgressBar } from "@/components/ProgressBar";
import { AlbumGrid } from "@/components/album/AlbumGrid";
import { BadgeIcon } from "@/components/album/BadgeIcon";
import { ShareButton } from "@/components/share/ShareButton";
import { BrandMark } from "@/components/Logo";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Mi Camino" };

export default async function AlbumPage() {
  const user = await requireUser();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const format = await getFormatter();
  const { memories, progress } = getAlbum(user.id, locale);
  const fmtDate = (ts: number) => format.dateTime(new Date(ts), { day: "2-digit", month: "2-digit", year: "numeric" });
  const next = progress.nextSuggested ? memories.find((m) => m.id === progress.nextSuggested!.id) : null;
  const j = progress.journey;
  const stamp = j.collectionComplete ? t("album.stampComplete") : j.arrived ? t("album.stampArrived") : null;
  const journeyLine =
    j.arrived && j.startedAt && j.arrivedAt
      ? `${t("album.journeyStart")}: ${fmtDate(j.startedAt)} · ${t("album.journeyEnd")}: ${fmtDate(j.arrivedAt)} · ${t("album.journeyDays", { days: j.days ?? 1 })}`
      : null;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t("album.title")}</h1>
          <p className="mt-1 font-semibold text-navy-500">{t("album.subtitle")}</p>
        </div>
        <ShareButton
          text={t("share.text", { owned: progress.owned, total: progress.total })}
          data={{
            kind: "album",
            owned: progress.owned,
            total: progress.total,
            percent: progress.percent,
            progressLabel: t("album.progress", { owned: progress.owned, total: progress.total, percent: progress.percent }),
            stagesLabel: t("album.stages", { done: progress.stagesDone, total: progress.stagesTotal }),
            tiles: memories.map((m) => ({ illustration: m.illustration, owned: m.owned })),
            journey: journeyLine,
            stamp,
          }}
        />
      </header>

      <section className="rounded-[28px] border border-navy-100 bg-white p-5 shadow-[var(--shadow-soft)] sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <p className="font-display text-xl font-extrabold sm:text-2xl" data-testid="album-progress">
            {t("album.progress", { owned: progress.owned, total: progress.total, percent: progress.percent })}
          </p>
          <p className="rounded-full bg-navy-50 px-3 py-1 text-sm font-bold text-navy-700">{t("album.stages", { done: progress.stagesDone, total: progress.stagesTotal })}</p>
        </div>
        <div className="mt-3">
          <ProgressBar value={progress.percent} label={t("album.title")} />
        </div>
        <h2 className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-navy-500">{t("album.byCategory")}</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {CATEGORIES.map((c) => {
            const s = progress.byCategory[c];
            return (
              <div key={c}>
                <div className="mb-1.5 flex justify-between text-sm font-bold">
                  <span>{t(`memory.category.${c}`)}</span>
                  <span className="text-navy-500">
                    {s.owned}/{s.total}
                  </span>
                </div>
                <ProgressBar value={s.total ? (s.owned / s.total) * 100 : 0} label={t(`memory.category.${c}`)} size="sm" />
              </div>
            );
          })}
        </div>
      </section>

      {j.arrived && (
        <section className="relative overflow-hidden rounded-[28px] bg-navy p-6 text-white shadow-[var(--shadow-lift)] sm:p-8" data-testid="journey-summary">
          <div className="flex items-start gap-4">
            <BrandMark size={72} className="flex-none" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-sun">{t("album.journeySubtitle")}</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{t("album.journeyTitle")}</h2>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/10 p-3">
              <dt className="text-[11px] font-bold uppercase text-white/70">{t("album.journeyStart")}</dt>
              <dd className="mt-1 font-display text-sm font-extrabold sm:text-lg">{j.startedAt ? fmtDate(j.startedAt) : "—"}</dd>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <dt className="text-[11px] font-bold uppercase text-white/70">{t("album.journeyEnd")}</dt>
              <dd className="mt-1 font-display text-sm font-extrabold sm:text-lg">{j.arrivedAt ? fmtDate(j.arrivedAt) : "—"}</dd>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <dt className="sr-only">{t("album.journeyDays", { days: j.days ?? 1 })}</dt>
              <dd className="font-display text-2xl font-extrabold text-sun sm:text-3xl">{j.days}</dd>
              <dd className="text-[11px] font-bold uppercase text-white/70">{t("album.journeyDaysUnit", { days: j.days ?? 1 })}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="font-display text-lg font-bold text-sun">{t("album.buenCamino")}</p>
            {stamp && (
              <div className="stamp-in pointer-events-none mr-2 rounded-xl border-4 border-sun px-3 py-1.5 font-display text-base font-extrabold uppercase tracking-wide text-sun sm:text-lg" data-testid="journey-stamp">
                {stamp}
              </div>
            )}
          </div>
        </section>
      )}

      <section aria-labelledby="badges-title">
        <h2 id="badges-title" className="mb-3 font-display text-xl font-extrabold">{t("album.badges")}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {progress.badges.map((b) => (
            <li key={b.key} className={`flex flex-col items-center rounded-2xl border p-4 text-center ${b.earned ? "border-sun bg-sun-50" : "border-navy-100 bg-white"}`} data-testid={`badge-${b.key}`} data-earned={b.earned ? "1" : "0"}>
              <BadgeIcon badge={b.key} earned={b.earned} />
              <p className={`mt-2 font-display text-sm font-extrabold leading-tight ${b.earned ? "" : "text-navy-500"}`}>{t(`album.badge.${b.key}`)}</p>
              <p className="mt-1 text-[11px] leading-snug text-navy-500">
                {b.earned && b.earnedAt ? t("album.badge.earnedOn", { date: fmtDate(b.earnedAt) }) : `${t(`album.badge.${b.key}_desc`)} · ${b.progress[0]}/${b.progress[1]}`}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {next && (
        <section className="flex items-center justify-between gap-4 rounded-2xl border border-sun bg-sun-50 p-4">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-navy-500">{t("album.next")}</p>
            <p className="truncate font-display text-lg font-extrabold">{next.title}</p>
            <p className="text-sm font-semibold text-navy-700">{next.placeName}</p>
          </div>
          <Link href={`/recuerdo/${next.slug}`} className="grid h-11 w-11 flex-none place-items-center rounded-full bg-navy text-white" aria-label={t("memory.openDetails", { title: next.title })}>
            <Icon name="arrowRight" />
          </Link>
        </section>
      )}

      <section aria-labelledby="collection-title">
        <h2 id="collection-title" className="mb-3 font-display text-xl font-extrabold">{t("album.collection")}</h2>
        {progress.owned === 0 && <p className="mb-4 rounded-2xl bg-navy-50 p-4 text-sm font-semibold text-navy-700">{t("album.empty")}</p>}
        <AlbumGrid
          items={memories.map((m) => ({
            slug: m.slug,
            number: m.number,
            total: m.total,
            title: m.title,
            placeName: m.placeName,
            illustration: m.illustration,
            rarity: m.rarity,
            category: m.category,
            owned: m.owned,
            collectedLabel: m.collectedAt
              ? m.isBonus
                ? t("memory.unlockedOn", { date: fmtDate(m.collectedAt) })
                : t("memory.collectedOn", { place: m.placeName, date: fmtDate(m.collectedAt) })
              : null,
            teaser: m.teaser,
            isDemo: m.collectedIsDemo,
          }))}
        />
      </section>
    </div>
  );
}
