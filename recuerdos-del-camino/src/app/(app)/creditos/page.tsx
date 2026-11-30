import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { getAllPhotosForCredits } from "@/lib/data/catalog";
import type { Locale } from "@/i18n/config";

export const metadata: Metadata = { title: "Créditos" };

export default async function CreditsPage() {
  await requireUser();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("credits");
  const photos = getAllPhotosForCredits(locale);
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-extrabold">{t("title")}</h1>
      <p className="mt-3 leading-relaxed text-navy-700">{t("intro")}</p>
      <section className="mt-8">
        <h2 className="font-display text-xl font-extrabold">{t("photosTitle")}</h2>
        <ul className="mt-4 space-y-3">
          {photos.map((p) => (
            <li key={p.id} className="flex gap-3 rounded-2xl border border-navy-100 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" width={72} height={72} loading="lazy" className="h-[72px] w-[72px] flex-none rounded-xl object-cover" />
              <div className="min-w-0 text-sm leading-snug">
                <p className="font-bold">
                  {String(p.memoryNumber).padStart(2, "0")} · {p.memoryTitle}
                </p>
                {p.caption && <p className="text-navy-700">{p.caption}</p>}
                <p className="mt-1 text-navy-500">
                  {t("author")}: {p.author} · {t("license")}:{" "}
                  {p.licenseUrl ? (
                    <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{p.license}</a>
                  ) : (
                    p.license
                  )}
                  {p.sourceUrl && (
                    <>
                      {" · "}
                      <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{t("source")}</a>
                    </>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-8">
        <h2 className="font-display text-xl font-extrabold">{t("fontsTitle")}</h2>
        <p className="mt-2 text-navy-700">{t("fontsBody")}</p>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-xl font-extrabold">{t("contentTitle")}</h2>
        <p className="mt-2 text-navy-700">{t("contentBody")}</p>
      </section>
    </article>
  );
}
