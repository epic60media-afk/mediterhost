import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { requireUser, canUseDemo } from "@/lib/auth/session";
import { getAlbum } from "@/lib/data/catalog";
import type { Locale } from "@/i18n/config";
import { GeoProvider, type DemoTarget } from "@/components/geo/GeoProvider";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BottomNav, DesktopNav, type NavItem } from "@/components/shell/NavLinks";
import { LogoLink } from "@/components/shell/LogoLink";
import { DemoPanel } from "@/components/demo/DemoPanel";
import { Icon } from "@/components/Icon";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { UnlockProvider } from "@/components/collect/UnlockProvider";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const { memories, progress } = getAlbum(user.id, locale);
  const demoAllowed = canUseDemo(user);
  const demoTargets: DemoTarget[] = demoAllowed
    ? memories
        .filter((m) => m.milestone && !m.isBonus)
        .map((m) => ({ slug: m.slug, title: m.title, place: m.placeName, lat: m.milestone!.lat, lon: m.milestone!.lon }))
    : [];

  const items: NavItem[] = [
    { href: "/", label: t("nav.camino"), icon: "map" },
    { href: "/mi-camino", label: t("nav.album"), icon: "album" },
    { href: "/como-funciona", label: t("nav.how"), icon: "info" },
    { href: "/perfil", label: t("nav.profile"), icon: "user" },
  ];

  return (
    <GeoProvider demoAllowed={demoAllowed} demoTargets={demoTargets}>
      <UnlockProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:font-bold">
          {t("common.skipToContent")}
        </a>
        <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
            <LogoLink demoAllowed={demoAllowed} homeLabel={t("nav.camino")} />
            <DesktopNav items={items} label={t("nav.mainNav")} />
            <div className="flex items-center gap-2">
              <Link
                href="/mi-camino"
                className="hidden min-h-8 items-center rounded-full bg-sun-100 px-3 text-xs font-extrabold text-navy sm:inline-flex"
                aria-label={t("album.progress", { owned: progress.owned, total: progress.total, percent: progress.percent })}
              >
                {progress.owned}/{progress.total}
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className="grid h-9 w-9 place-items-center rounded-full text-navy-700 hover:bg-navy-50" aria-label={t("nav.admin")} title={t("nav.admin")}>
                  <Icon name="settings" size={20} />
                </Link>
              )}
              <LanguageSwitcher />
            </div>
          </div>
        </header>
        <OfflineBanner label={t("common.offline")} />
        <main id="main" className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 lg:pb-16">
          {children}
        </main>
        <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-navy-50 px-4 pb-28 pt-5 text-xs font-semibold text-navy-500 lg:pb-8">
          <span className="font-display font-bold text-navy-700">{t("common.appName")}</span>
          <Link href="/privacidad" className="hover:text-navy">{t("nav.privacy")}</Link>
          <Link href="/creditos" className="hover:text-navy">{t("nav.credits")}</Link>
          {demoAllowed && <DemoPanel />}
        </footer>
        <BottomNav items={items} label={t("nav.mainNav")} />
      </UnlockProvider>
    </GeoProvider>
  );
}
