"use client";
import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { loginAction, type LoginState } from "@/lib/actions/session";
import { clearUserCache } from "@/components/pwa/clearUserCache";

export function LoginForm() {
  const t = useTranslations("login");
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const [forgot, setForgot] = useState(false);
  useEffect(() => clearUserCache(), []);
  const error =
    state?.error === "locked"
      ? t("errorLocked", { minutes: state.minutes ?? 15 })
      : state?.error === "inactive"
        ? t("errorInactive")
        : state?.error
          ? t("errorInvalid")
          : null;
  return (
    <form action={action} className="mt-5 space-y-4" noValidate>
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-bold">
          {t("username")}
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          className="w-full rounded-xl border border-navy-300 bg-white px-4 py-3 text-base outline-none focus:border-navy focus:ring-4 focus:ring-sun/40"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
          {t("password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-xl border border-navy-300 bg-white px-4 py-3 text-base outline-none focus:border-navy focus:ring-4 focus:ring-sun/40"
        />
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-danger-100 px-4 py-3 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-sun px-6 py-3.5 font-display text-base font-extrabold text-navy shadow-[var(--shadow-soft)] transition hover:bg-sun-600 disabled:opacity-60"
      >
        {pending ? t("submitting") : t("submit")}
      </button>
      <div className="text-center">
        <button type="button" onClick={() => setForgot((v) => !v)} className="text-sm font-semibold text-navy-500 underline underline-offset-4" aria-expanded={forgot}>
          {t("forgot")}
        </button>
        {forgot && <p className="mt-2 text-sm text-navy-700">{t("forgotHelp")}</p>}
      </div>
    </form>
  );
}
