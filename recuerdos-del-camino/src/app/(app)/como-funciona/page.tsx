import type { Metadata } from "next";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { getSiteTexts } from "@/lib/data/settings";
import { getAlbum, getLocalities } from "@/lib/data/catalog";
import type { Locale } from "@/i18n/config";
import { Icon } from "@/components/Icon";
import { StepArt } from "@/components/how/StepArt";

export const metadata: Metadata = { title: "Cómo funciona" };

export default async function HowPage() {
  const user = await requireUser();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const texts = getSiteTexts(locale);
  const { progress } = getAlbum(user.id, locale);
  const places = getLocalities().length;
  const steps = [1, 2, 3, 4, 5] as const;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{t("how.title")}</h1>
      <p className="mt-2 text-lg text-navy-700">{t("how.subtitle")}</p>
      <ol className="mt-8 space-y-5">
        {steps.map((n) => {
          const title = texts[`how_${n}_title` as const];
          const body = texts[`how_${n}_body` as const]
            .replace("{places}", String(places))
            .replace("{memories}", String(progress.total))
            .replace("{owned}", String(progress.owned))
            .replace("{percent}", String(progress.percent));
          return (
            <li key={n} className="grid items-center gap-5 overflow-hidden rounded-[28px] border border-navy-100 bg-white p-5 shadow-[var(--shadow-soft)] sm:grid-cols-[200px_1fr] sm:p-6">
              <StepArt step={n} />
              <div>
                <span className="inline-block rounded-full bg-sun px-3 py-1 font-display text-xs font-extrabold uppercase tracking-[0.1em] text-navy">
                  {t("how.stepLabel", { n: String(n).padStart(2, "0"), title })}
                </span>
                <p className="mt-3 text-[16px] leading-relaxed text-navy-900">{body}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-3xl bg-navy p-6 text-white">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-sun">
            <Icon name="locate" /> {t("how.privacyTitle")}
          </h2>
          <p className="mt-2 leading-relaxed text-white/90">{t("how.privacyBody")}</p>
        </section>
        <section className="rounded-3xl bg-sun-50 p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold">
            <Icon name="download" /> {t("how.installTitle")}
          </h2>
          <p className="mt-2 leading-relaxed text-navy-700">{t("how.installBody")}</p>
        </section>
      </div>
      <div className="mt-8 text-center">
        <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3.5 font-display font-extrabold">
          {t("how.cta")} <Icon name="arrowRight" size={18} />
        </Link>
      </div>
    </div>
  );
}
