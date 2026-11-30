"use client";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocaleAction } from "@/lib/actions/session";
import { locales, localeNames } from "@/i18n/config";

export function LanguageSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const locale = useLocale();
  const t = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={t("language")} className={`inline-flex rounded-full p-0.5 text-xs font-bold ${tone === "dark" ? "bg-white/10" : "bg-navy-50"}`}>
      {locales.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            title={localeNames[l]}
            aria-label={localeNames[l]}
            aria-pressed={active}
            disabled={pending}
            onClick={() =>
              start(async () => {
                await setLocaleAction(l, pathname);
                router.refresh();
              })
            }
            className={`min-h-8 min-w-9 rounded-full px-2.5 py-1.5 uppercase transition-colors ${
              active
                ? "bg-sun text-navy shadow-sm"
                : tone === "dark"
                  ? "text-white/80 hover:text-white"
                  : "text-navy-500 hover:text-navy"
            }`}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
