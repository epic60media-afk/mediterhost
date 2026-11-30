"use client";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { distanceM, formatDistance, useGeo } from "@/components/geo/GeoProvider";
import { Icon } from "@/components/Icon";
import { CollectButton } from "@/components/collect/CollectButton";

export type ListMemory = {
  slug: string;
  number: number;
  total: number;
  title: string;
  placeName: string;
  illustration: string;
  stage: number;
  localityName: string;
  kmToSantiago: number | null;
  owned: boolean;
  availability: string;
  isBonus: boolean;
  bonusThreshold: number | null;
  radiusM: number | null;
  lat: number | null;
  lon: number | null;
  extraTitle: string;
  requiredCount: number;
};

export function MemoryList({ memories, nextSlug, ownedCount }: { memories: ListMemory[]; nextSlug: string | null; ownedCount: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const { position } = useGeo();
  const stages = [...new Set(memories.map((m) => m.stage))].sort((a, b) => a - b);

  const radiusText = (r: number) => formatDistance(r, locale);

  return (
    <div className="space-y-6">
      {stages.map((stage) => {
        const items = memories.filter((m) => m.stage === stage && !m.isBonus);
        if (!items.length) return null;
        const first = items[0];
        return (
          <section key={stage} aria-labelledby={`stage-${stage}`}>
            <h3 id={`stage-${stage}`} className="mb-2 flex items-baseline gap-2">
              <span className="rounded-full bg-sun px-2.5 py-0.5 font-display text-[11px] font-extrabold uppercase tracking-wide text-navy">
                {t("home.stage", { n: stage })}
              </span>
              <span className="font-display text-lg font-extrabold">{first.localityName}</span>
              {first.kmToSantiago != null && first.kmToSantiago > 0 && (
                <span className="text-xs font-semibold text-navy-500">≈ {t("home.kmToSantiago", { km: first.kmToSantiago })}</span>
              )}
            </h3>
            <ul className="space-y-2.5">
              {items.map((m) => {
                const dist = position && m.lat != null && m.lon != null ? distanceM(position, { lat: m.lat, lon: m.lon }) : null;
                const near = dist != null && m.radiusM != null && dist <= m.radiusM * 2;
                const state = m.owned ? "collected" : m.availability !== "available" ? m.availability : near ? "nearby" : m.slug === nextSlug ? "available" : "locked";
                const chip =
                  state === "collected"
                    ? "bg-moss-100 text-moss"
                    : state === "nearby" || state === "available"
                      ? "bg-sun text-navy"
                      : state === "locked"
                        ? "bg-navy-50 text-navy-500"
                        : "bg-stone-200 text-stone";
                return (
                  <li key={m.slug} data-testid={`list-item-${m.slug}`} data-state={state} className={`rounded-2xl border p-3 ${m.slug === nextSlug ? "border-sun bg-sun-50" : "border-navy-100 bg-white"}`}>
                    <div className="flex gap-3">
                      <Link href={`/recuerdo/${m.slug}`} className="flex-none" aria-label={t("memory.openDetails", { title: m.title })}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/illustrations/${m.illustration}.svg`} alt="" width={64} height={64} className={`h-16 w-16 rounded-xl bg-navy-50 ${m.owned ? "" : "locked-art"}`} loading="lazy" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-display text-[11px] font-extrabold text-navy-500">
                            {String(m.number).padStart(2, "0")}/{m.total}
                          </span>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${chip}`}>
                            {state === "collected" && <Icon name="check" size={12} strokeWidth={3} />}
                            {state === "locked" && <Icon name="lock" size={12} strokeWidth={2.4} />}
                            {t(`state.${state}`)}
                          </span>
                          {dist != null && !m.owned && (
                            <span className="text-[11px] font-bold text-navy-700">{t("home.distanceAway", { distance: formatDistance(dist, locale) })}</span>
                          )}
                        </div>
                        <Link href={`/recuerdo/${m.slug}`} className="mt-0.5 block font-display font-bold leading-snug hover:underline">
                          {m.title}
                        </Link>
                        <p className="text-xs font-semibold text-navy-500">{m.placeName}</p>
                        {!m.owned && (
                          <p className="mt-1.5 text-xs leading-relaxed text-navy-700">
                            <Icon name="pin" size={13} className="mr-1 inline -translate-y-px" />
                            {t("memory.unlockLocation", { radius: radiusText(m.radiusM ?? 400), place: m.placeName })}
                            {m.requiredCount > 0 && ` ${t("memory.requiresCount", { count: m.requiredCount })}`}
                            {m.extraTitle && (
                              <>
                                <br />
                                <Icon name="sparkle" size={13} className="mr-1 inline -translate-y-px" />
                                {m.extraTitle}
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                    {!m.owned && m.availability === "available" && (m.slug === nextSlug || near) && (
                      <div className="mt-3">
                        <CollectButton memory={{ slug: m.slug, title: m.title, placeName: m.placeName, lat: m.lat!, lon: m.lon!, illustration: m.illustration, number: m.number, total: m.total }} size="sm" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {memories
        .filter((m) => m.isBonus)
        .map((m) => (
          <section key={m.slug} className="rounded-2xl border-2 border-dashed border-sun-600 bg-sun-50 p-4">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/illustrations/${m.illustration}.svg`} alt="" width={64} height={64} className={`h-16 w-16 rounded-xl bg-white ${m.owned ? "" : "locked-art"}`} />
              <div>
                <p className="text-[11px] font-extrabold uppercase text-navy-500">{t("state.bonus")} · {String(m.number).padStart(2, "0")}/{m.total}</p>
                <Link href={`/recuerdo/${m.slug}`} className="font-display font-bold hover:underline">{m.title}</Link>
                <p className="text-xs text-navy-700">
                  {m.owned ? t("state.collected") : `${t("memory.unlockBonus", { count: m.bonusThreshold ?? 5 })} ${t("memory.bonusProgress", { owned: Math.min(ownedCount, m.bonusThreshold ?? 5), count: m.bonusThreshold ?? 5 })}`}
                </p>
              </div>
            </div>
          </section>
        ))}
    </div>
  );
}
