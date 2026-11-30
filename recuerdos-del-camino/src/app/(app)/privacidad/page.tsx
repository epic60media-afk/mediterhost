import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Privacidad" };

export default async function PrivacyPage() {
  await requireUser();
  const t = await getTranslations("privacy");
  const sections = [
    ["purposeTitle", "purposeBody"],
    ["locationTitle", "locationBody"],
    ["retentionTitle", "retentionBody"],
    ["cookiesTitle", "cookiesBody"],
    ["rightsTitle", "rightsBody"],
  ] as const;
  return (
    <article className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-extrabold">{t("title")}</h1>
      <p className="mt-3 text-lg leading-relaxed text-navy-700">{t("intro")}</p>
      <section className="mt-6 rounded-3xl bg-navy-50 p-5">
        <h2 className="font-display text-lg font-extrabold">{t("dataTitle")}</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed">
          {t("dataItems").split("|").map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      </section>
      {sections.map(([h, b]) => (
        <section key={h} className="mt-6">
          <h2 className="font-display text-lg font-extrabold">{t(h)}</h2>
          <p className="mt-2 leading-relaxed text-navy-900">{t(b)}</p>
        </section>
      ))}
    </article>
  );
}
