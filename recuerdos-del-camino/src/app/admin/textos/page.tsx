import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/auth/session";
import { getDb, schema } from "@/db";
import { SITE_TEXT_KEYS } from "@/lib/data/settings";
import { SiteTextsForm } from "@/components/admin/SiteTextsForm";
import type { Locale } from "@/i18n/config";

export default async function AdminTexts() {
  await requireAdmin();
  const t = await getTranslations("admin.texts");
  const rows = getDb().select().from(schema.siteTexts).all();
  const values: Record<string, Record<Locale, string>> = {};
  for (const r of rows) (values[r.key] ??= { es: "", en: "", gl: "" })[r.locale] = r.value;
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold">{t("title")}</h1>
      <p className="text-sm text-navy-700">{t("help")}</p>
      <SiteTextsForm keys={[...SITE_TEXT_KEYS]} values={values} />
    </div>
  );
}
