import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/auth/session";
import { AdminNav } from "@/components/admin/AdminNav";
import { BrandMark } from "@/components/Logo";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Backoffice" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const t = await getTranslations("admin");
  return (
    <div className="min-h-dvh bg-navy-50">
      <header className="bg-navy text-white">
        <div className="mx-auto max-w-6xl px-4 pb-4 pt-4">
          <div className="flex items-center justify-between gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <BrandMark size={36} />
              <span className="font-display text-lg font-extrabold">{t("title")}</span>
            </Link>
            <div className="flex items-center gap-2">
              <LanguageSwitcher tone="dark" />
              <Link href="/" className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-2 text-sm font-bold hover:bg-white/20 sm:inline-flex">
                <Icon name="arrowLeft" size={16} /> {t("backToApp")}
              </Link>
              <Link href="/" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 sm:hidden" aria-label={t("backToApp")}>
                <Icon name="arrowLeft" size={18} />
              </Link>
            </div>
          </div>
          <div className="mt-4">
            <AdminNav
              items={[
                { href: "/admin", label: t("nav.dashboard"), icon: "chart" },
                { href: "/admin/recuerdos", label: t("nav.memories"), icon: "pin" },
                { href: "/admin/usuarios", label: t("nav.users"), icon: "users" },
                { href: "/admin/textos", label: t("nav.texts"), icon: "text" },
                { href: "/admin/ajustes", label: t("nav.settings"), icon: "sliders" },
              ]}
            />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
