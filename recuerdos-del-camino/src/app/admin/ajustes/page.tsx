import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/auth/session";
import { getEngineConfig } from "@/lib/data/settings";
import { SettingsForm } from "@/components/admin/SiteTextsForm";

export default async function AdminSettings() {
  await requireAdmin();
  const t = await getTranslations("admin.settings");
  const c = getEngineConfig();
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold">{t("title")}</h1>
      <SettingsForm values={{ accuracyGoodM: c.accuracyGoodM, accuracyMaxM: c.accuracyMaxM, maxSpeedKmh: c.maxSpeedKmh, maxAttemptsPerMinute: c.maxAttemptsPerMinute }} />
    </div>
  );
}
