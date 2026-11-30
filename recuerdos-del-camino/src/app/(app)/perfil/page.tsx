import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { LogoutButton } from "@/components/LogoutButton";
import { dismissFirstLoginAction } from "@/lib/actions/profile";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/password";
import { ProfileForms } from "./ProfileForms";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = { title: "Perfil" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const user = await requireUser();
  const t = await getTranslations("profile");
  const sp = await searchParams;
  const welcome = sp.bienvenida === "1" && user.mustChangePassword;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-3xl font-extrabold">{t("title")}</h1>
      {welcome && (
        <section className="rounded-3xl border-2 border-sun bg-sun-50 p-5" data-testid="first-login">
          <h2 className="font-display text-lg font-extrabold">{t("firstLoginTitle")}</h2>
          <p className="mt-1 text-navy-700">{t("firstLoginBody")}</p>
          <form action={dismissFirstLoginAction} className="mt-3">
            <button className="rounded-full bg-white px-4 py-2 text-sm font-bold shadow-sm">{t("firstLoginLater")}</button>
          </form>
        </section>
      )}
      <ProfileForms
        user={{ username: user.username, displayName: user.displayName, locale: user.locale, isAdmin: user.role === "admin" }}
        minLength={PASSWORD_MIN_LENGTH}
        focusPassword={welcome}
      />
      <div className="flex flex-wrap gap-3">
        {user.role === "admin" && (
          <Link href="/admin" className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 font-bold text-white">
            <Icon name="settings" size={18} /> {t("adminLink")}
          </Link>
        )}
        <LogoutButton label={t("logout")} />
      </div>
    </div>
  );
}
