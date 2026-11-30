import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { getAlbum, getLocalities } from "@/lib/data/catalog";
import { getSiteTexts } from "@/lib/data/settings";
import type { Locale } from "@/i18n/config";
import { ProgressBar } from "@/components/ProgressBar";
import { CaminoExplorer } from "@/components/home/CaminoExplorer";
import { CollectButton } from "@/components/collect/CollectButton";
import { Icon } from "@/components/Icon";
import { BrandMark } from "@/components/Logo";

export default async function HomePage() {
  const user = await requireUser();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const texts = getSiteTexts(locale);
  const { memories, progress } = getAlbum(user.id, locale);
  const localities = getLocalities();
  const next = progress.nextSuggested ? memories.find((m) => m.id === progress.nextSuggested!.id) : null;

  const located = memories.filter((m) => m.milestone && !m.isBonus);
  const mapMemories = located.map((m) => ({
    slug: m.slug,
    number: m.number,
    total: m.total,
    title: m.title,
    placeName: m.placeName,
    illustration: m.illustration,
    localityName: m.locality.name,
    localitySlug: m.locality.slug,
    isMain: m.isMain,
    owned: m.owned,
    availability: m.availability,
    lat: m.milestone!.lat,
    lon: m.milestone!.lon,
    radiusM: m.milestone!.radiusM,
  }));
  const listMemories = memories.map((m) => ({
    slug: m.slug,
    number: m.number,
    total: m.total,
    title: m.title,
    placeName: m.placeName,
    illustration: m.illustration,
    stage: m.locality.stage,
    localityName: m.locality.name,
    kmToSantiago: m.locality.kmToSantiago,
    owned: m.owned,
    availability: m.availability,
    isBonus: m.isBonus,
    bonusThreshold: m.bonusThreshold,
    radiusM: m.milestone?.radiusM ?? null,
    lat: m.milestone?.lat ?? null,
    lon: m.milestone?.lon ?? null,
    extraTitle: m.extraTitle,
    requiredCount: m.milestone?.requiredCount ?? 0,
  }));
  const ownedLocation = memories.filter((m) => m.owned && !m.isBonus).length;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[28px] bg-navy px-5 py-7 text-white shadow-[var(--shadow-lift)] sm:px-8 sm:py-9">
        <svg className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-[0.08]" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="48" fill="none" stroke="#FFCD00" strokeWidth="2" strokeDasharray="4 5" />
        </svg>
        <div className="relative flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-sun">{texts.welcome.replace("{name}", user.displayName)}</p>
            <h1 className="mt-2 font-display text-[26px] font-extrabold leading-tight sm:text-4xl">{texts.home_title}</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/85">{texts.home_subtitle}</p>
          </div>
          <BrandMark size={64} className="hidden flex-none sm:block" />
        </div>
        <div className="relative mt-6">
          <div className="mb-2 flex items-end justify-between gap-2 text-sm font-bold">
            <span>{t("album.progress", { owned: progress.owned, total: progress.total, percent: progress.percent })}</span>
            <span className="text-white/70">{t("album.stages", { done: progress.stagesDone, total: progress.stagesTotal })}</span>
          </div>
          <ProgressBar value={progress.percent} label={t("album.title")} tone="dark" />
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.12em] text-white/60">
            {t("home.summary", { places: localities.length, memories: progress.total })}
          </p>
        </div>
      </section>

      <section aria-labelledby="next-title" className="rounded-[28px] border border-navy-100 bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6">
        <h2 id="next-title" className="text-xs font-extrabold uppercase tracking-[0.14em] text-navy-500">{t("home.nextTitle")}</h2>
        {next ? (
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/illustrations/${next.illustration}.svg`} alt="" width={88} height={88} className="locked-art h-[88px] w-[88px] flex-none rounded-2xl bg-navy-50" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-navy-500">
                  {String(next.number).padStart(2, "0")}/{next.total} · {t("home.stage", { n: next.locality.stage })}
                </p>
                <p className="font-display text-xl font-extrabold leading-tight">{next.title}</p>
                <p className="mt-0.5 text-sm font-semibold text-navy-700">{next.placeName}</p>
                <Link href={`/recuerdo/${next.slug}`} className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-navy underline-offset-4 hover:underline">
                  {t("home.viewDetails")} <Icon name="arrowRight" size={16} />
                </Link>
              </div>
            </div>
            <div className="sm:w-[340px]">
              <CollectButton
                memory={{
                  slug: next.slug,
                  title: next.title,
                  placeName: next.placeName,
                  lat: next.milestone!.lat,
                  lon: next.milestone!.lon,
                  illustration: next.illustration,
                  number: next.number,
                  total: next.total,
                }}
              />
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <p className="font-display text-lg font-bold">{t("home.nextNone")}</p>
            <p className="text-sm text-navy-700">{t("home.nextNoneBody")}</p>
            <Link href="/mi-camino" className="mt-3 inline-flex rounded-full bg-sun px-5 py-2.5 font-display font-extrabold">{t("home.goAlbum")}</Link>
          </div>
        )}
      </section>

      <section aria-labelledby="camino-title">
        <h2 id="camino-title" className="mb-4 font-display text-2xl font-extrabold">{t("home.sectionTitle")}</h2>
        <CaminoExplorer
          mapMemories={mapMemories}
          listMemories={listMemories}
          localities={localities.map((l) => ({ slug: l.slug, name: l.name, lat: l.lat, lon: l.lon, stage: l.stage }))}
          nextSlug={next?.slug ?? null}
          ownedLocationCount={ownedLocation}
        />
      </section>
    </div>
  );
}
