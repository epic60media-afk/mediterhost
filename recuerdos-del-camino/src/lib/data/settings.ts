import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { DEFAULT_CONFIG, type EngineConfig } from "@/lib/geo/engine";
import type { Locale } from "@/i18n/config";

export const SETTING_KEYS = ["accuracyGoodM", "accuracyMaxM", "maxSpeedKmh", "maxAttemptsPerMinute"] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

export function getEngineConfig(): EngineConfig {
  const rows = getDb().select().from(schema.settings).all();
  const cfg: EngineConfig = { ...DEFAULT_CONFIG };
  for (const r of rows) {
    if ((SETTING_KEYS as readonly string[]).includes(r.key)) {
      const n = Number(r.value);
      if (Number.isFinite(n) && n > 0) (cfg as Record<string, number | string>)[r.key] = n;
    }
  }
  return cfg;
}

export function setSetting(key: SettingKey, value: number) {
  getDb()
    .insert(schema.settings)
    .values({ key, value: String(value) })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: String(value) } })
    .run();
}

/** Editable texts shown on the site. Keys and their defaults live in the seed. */
export const SITE_TEXT_KEYS = [
  "home_title",
  "home_subtitle",
  "welcome",
  "how_1_title",
  "how_1_body",
  "how_2_title",
  "how_2_body",
  "how_3_title",
  "how_3_body",
  "how_4_title",
  "how_4_body",
  "how_5_title",
  "how_5_body",
] as const;
export type SiteTextKey = (typeof SITE_TEXT_KEYS)[number];

export function getSiteTexts(locale: Locale): Record<SiteTextKey, string> {
  const rows = getDb().select().from(schema.siteTexts).all();
  const out = {} as Record<SiteTextKey, string>;
  for (const k of SITE_TEXT_KEYS) {
    out[k] =
      rows.find((r) => r.key === k && r.locale === locale)?.value ??
      rows.find((r) => r.key === k && r.locale === "es")?.value ??
      "";
  }
  return out;
}

export function setSiteText(key: SiteTextKey, locale: Locale, value: string) {
  getDb()
    .insert(schema.siteTexts)
    .values({ key, locale, value, updatedAt: Date.now() })
    .onConflictDoUpdate({ target: [schema.siteTexts.key, schema.siteTexts.locale], set: { value, updatedAt: Date.now() } })
    .run();
}

export function getUser(id: number) {
  return getDb().select().from(schema.users).where(eq(schema.users.id, id)).get();
}
