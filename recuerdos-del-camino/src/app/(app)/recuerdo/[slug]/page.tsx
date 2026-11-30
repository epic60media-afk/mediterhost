import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { getAlbum, getMemoryContent, getMemoryPreview } from "@/lib/data/catalog";
import type { Locale } from "@/i18n/config";
import { CardFace } from "@/components/cards/CardFace";
import { CollectButton } from "@/components/collect/CollectButton";
import { ShareButton } from "@/components/share/ShareButton";
import { Quiz } from "@/components/memory/Quiz";
import { RichText } from "@/components/memory/RichText";
import { PhotoFigure } from "@/components/memory/PhotoFigure";
import { Icon } from "@/components/Icon";
import { formatDistance } from "@/lib/geo/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const user = await requireUser();
  const locale = (await getLocale()) as Locale;
  const m = getAlbum(user.id, locale).memories.find((x) => x.slug === slug);
  return { title: m?.title ?? "—" };
}

export default async function MemoryPage({ params }: Props) {
  const { slug } = await params;
  const user = await requireUser();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const format = await getFormatter();
  const { memories, progress } = getAlbum(user.id, locale);
  const m = memories.find((x) => x.slug === slug);
  if (!m) notFound();

  const content = m.owned ? getMemoryContent(m.id, locale) : null;
  const preview = m.owned ? null : getMemoryPreview(m.id, locale);
  const fmt = (ts: number) => format.dateTime(new Date(ts), { day: "2-digit", month: "2-digit", year: "numeric" });
  const dateLabel = m.collectedAt
    ? m.isBonus
      ? t("memory.unlockedOn", { date: fmt(m.collectedAt) })
      : t("memory.collectedOn", { place: m.placeName, date: fmt(m.collectedAt) })
    : "";
  const ownedLocation = memories.filter((x) => x.owned && !x.isBonus).length;
  const idx = memories.findIndex((x) => x.slug === slug);
  const prev = memories[idx - 1];
  const next = memories[idx + 1];

  const credit = (p: { author: string; license: string }) => t("memory.photoCredit", { author: p.author, license: p.license });

  return (
    <article className="mx-auto max-w-5xl">
      <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-navy-700 hover:text-navy">
        <Icon name="arrowLeft" size={18} /> {t("common.back")}
      </Link>
      <div className="grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="mx-auto w-full max-w-[320px]">
            <CardFace
              number={m.number}
              total={m.total}
              title={m.title}
              placeName={m.placeName}
              illustration={m.illustration}
              rarity={m.rarity}
              rarityLabel={t(`memory.rarity.${m.rarity}`)}
              categoryLabel={t(`memory.category.${m.category}`)}
              locked={!m.owned}
              size="lg"
            />
          </div>
          <p className="mt-3 text-center text-xs font-bold text-navy-500">
            {t(`memory.rarity.${m.rarity}`)} · {t(`memory.category.${m.category}`)} · {t("home.stage", { n: m.locality.stage })} {m.locality.name}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-navy-500">
            {String(m.number).padStart(2, "0")}/{m.total} · {m.placeName}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{m.title}</h1>
          {m.teaser && <p className="mt-2 text-lg font-semibold text-navy-700">{m.teaser}</p>}

          {m.owned && content ? (
            <div className="mt-5 space-y-8">
              <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-moss-100 px-4 py-3">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-moss text-white">
                  <Icon name="check" size={18} strokeWidth={3} />
                </span>
                <p className="font-bold" data-testid="collected-line">
                  {dateLabel}
                  {m.collectedTimes > 1 && <span className="font-semibold text-navy-700"> · {t("memory.collectedTimes", { count: m.collectedTimes })}</span>}
                  {m.collectedIsDemo && <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] uppercase text-navy-500">{t("memory.demoBadge")}</span>}
                </p>
              </div>

              <ShareButton
                variant="ghost"
                text={t("share.memoryText", { title: m.title, place: m.placeName })}
                data={{
                  kind: "memory",
                  title: m.title,
                  placeName: m.placeName,
                  number: m.number,
                  total: m.total,
                  illustration: m.illustration,
                  dateLabel,
                  categoryLabel: t(`memory.category.${m.category}`),
                }}
              />

              {content.photos.length > 0 && (
                <section aria-label={t("memory.photos")} className={`grid items-start gap-4 ${content.photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {content.photos.map((p) => (
                    <PhotoFigure key={p.id} photo={p} alt={p.caption || m.title} creditLabel={credit(p)} sourceLabel={t("memory.photoSource")} />
                  ))}
                </section>
              )}

              <section>
                <h2 className="font-display text-xl font-extrabold">{t("memory.story")}</h2>
                <RichText text={content.story} className="mt-3 text-[16.5px] text-navy-900" />
              </section>

              {content.curiosities.length > 0 && (
                <section className="rounded-3xl bg-navy-50 p-5">
                  <h2 className="font-display text-xl font-extrabold">{t("memory.curiosities")}</h2>
                  <ul className="mt-3 space-y-3">
                    {content.curiosities.map((c, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-sun font-display text-sm font-extrabold">{i + 1}</span>
                        <span className="leading-relaxed">{c}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {(content.extraBody || (content.quiz && content.quiz.length > 0)) && (
                <section>
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-navy-500">{t(`memory.extra.${m.extraType}`)}</p>
                  <h2 className="mt-1 font-display text-xl font-extrabold">{m.extraTitle}</h2>
                  {content.extraBody && <RichText text={content.extraBody} className="mt-3" />}
                  {content.quiz && content.quiz.length > 0 && (
                    <div className="mt-4">
                      <Quiz questions={content.quiz} />
                    </div>
                  )}
                </section>
              )}

              {content.recommendation && (
                <section className="rounded-3xl border-2 border-sun bg-sun-50 p-5">
                  <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                    <Icon name="star" size={20} /> {t("memory.recommendation")}
                  </h2>
                  <p className="mt-2 leading-relaxed">{content.recommendation}</p>
                </section>
              )}
            </div>
          ) : (
            <div className="mt-5 space-y-6">
              <div className="rounded-3xl border border-navy-100 bg-white p-5 shadow-[var(--shadow-soft)]">
                <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
                  <Icon name="lock" size={20} /> {t("memory.lockedTitle")}
                </h2>
                {preview && (
                  <div className="mt-3 space-y-3 text-navy-700">
                    <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-navy-500">{t("memory.preview")}</p>
                    <p className="leading-relaxed">{preview.storyStart}…</p>
                    {preview.curiosity && <p className="rounded-2xl bg-navy-50 p-3 text-sm leading-relaxed">💡 {preview.curiosity}</p>}
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-navy-50 p-4">
                  <h3 className="font-display font-bold">{t("memory.howToUnlock")}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-700">
                    {m.isBonus
                      ? `${t("memory.unlockBonus", { count: m.bonusThreshold ?? 5 })} ${t("memory.bonusProgress", { owned: Math.min(ownedLocation, m.bonusThreshold ?? 5), count: m.bonusThreshold ?? 5 })}`
                      : t("memory.unlockLocation", { radius: formatDistance(m.milestone?.radiusM ?? 400, locale), place: m.placeName })}
                    {!!m.milestone?.requiredCount && ` ${t("memory.requiresCount", { count: m.milestone.requiredCount })}`}
                  </p>
                  {m.unlockHint && <p className="mt-2 text-sm italic text-navy-700">{m.unlockHint}</p>}
                  {m.milestone && m.milestone.points.length > 0 && (
                    <p className="mt-2 text-xs text-navy-500">{t("memory.alternativePoints", { points: m.milestone.points.map((p) => p.label).filter(Boolean).join(", ") })}</p>
                  )}
                </div>
                <div className="rounded-2xl bg-sun-50 p-4">
                  <h3 className="font-display font-bold">{t("memory.willUnlock")}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy-700">
                    {m.extraTitle && <strong className="block text-navy">{m.extraTitle}</strong>}
                    {t("memory.willUnlockBody")}
                  </p>
                </div>
              </div>

              {!m.isBonus && m.milestone && m.availability === "available" && (
                <CollectButton
                  memory={{ slug: m.slug, title: m.title, placeName: m.placeName, lat: m.milestone.lat, lon: m.milestone.lon, illustration: m.illustration, number: m.number, total: m.total }}
                />
              )}
              {!m.isBonus && m.availability !== "available" && (
                <p className="rounded-2xl bg-stone-200 px-4 py-3 text-sm font-semibold text-navy-700">
                  {t(`state.${m.availability}`)} — {t("memory.unavailableNote")}
                </p>
              )}
              {m.cover && (
                <PhotoFigure photo={m.cover} alt={m.cover.caption || m.title} creditLabel={credit(m.cover)} sourceLabel={t("memory.photoSource")} locked />
              )}
            </div>
          )}

          <nav className="mt-10 flex items-center justify-between gap-3 border-t border-navy-100 pt-5 text-sm font-bold" aria-label={t("album.collection")}>
            {prev ? (
              <Link href={`/recuerdo/${prev.slug}`} className="inline-flex min-w-0 items-center gap-1.5 text-navy-700 hover:text-navy">
                <Icon name="arrowLeft" size={16} className="flex-none" /> <span className="truncate">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/recuerdo/${next.slug}`} className="inline-flex min-w-0 items-center gap-1.5 text-right text-navy-700 hover:text-navy">
                <span className="truncate">{next.title}</span> <Icon name="arrowRight" size={16} className="flex-none" />
              </Link>
            )}
          </nav>
          <p className="sr-only">{t("album.progress", { owned: progress.owned, total: progress.total, percent: progress.percent })}</p>
        </div>
      </div>
    </article>
  );
}
