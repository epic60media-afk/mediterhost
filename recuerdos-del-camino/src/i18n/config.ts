export const locales = ["es", "en", "gl"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const localeNames: Record<Locale, string> = { es: "Español", en: "English", gl: "Galego" };
export const intlLocale: Record<Locale, string> = { es: "es-ES", en: "en-GB", gl: "gl-ES" };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (locales as readonly string[]).includes(v);
}
