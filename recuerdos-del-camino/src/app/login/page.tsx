import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BrandMark } from "@/components/Logo";
import { Landscape } from "@/components/Landscape";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Acceso" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  const t = await getTranslations();
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <Landscape className="pointer-events-none absolute inset-x-0 bottom-0 h-[46vh] w-full" />
      <div className="relative z-10 flex justify-end p-4">
        <LanguageSwitcher />
      </div>
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-10">
        <div className="mt-2 flex flex-col items-center text-center">
          <BrandMark size={96} />
          <h1 className="mt-4 font-display text-3xl font-extrabold text-navy">{t("common.appName")}</h1>
          <p className="mt-2 text-sm font-bold uppercase tracking-[0.18em] text-navy-500">{t("common.tagline")}</p>
        </div>
        <div className="mt-8 rounded-[var(--radius-card)] border border-navy-100 bg-white/95 p-6 shadow-[var(--shadow-lift)] backdrop-blur">
          <h2 className="font-display text-xl font-bold">{t("login.title")}</h2>
          <p className="mt-1 text-sm text-navy-500">{t("login.privateNote")}</p>
          <LoginForm />
          <details className="mt-5 border-t border-navy-100 pt-4 text-sm">
            <summary className="cursor-pointer font-bold text-navy-700">{t("login.privacyTitle")}</summary>
            <p className="mt-2 leading-relaxed text-navy-500">{t("login.privacyBody")}</p>
          </details>
        </div>
      </div>
    </main>
  );
}
