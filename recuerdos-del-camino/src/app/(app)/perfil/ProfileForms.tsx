"use client";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { changePasswordAction, deleteAccountAction, updateProfileAction, type FormState } from "@/lib/actions/profile";
import { locales, localeNames } from "@/i18n/config";

const input = "w-full rounded-xl border border-navy-300 bg-white px-4 py-3 outline-none focus:border-navy focus:ring-4 focus:ring-sun/40";
const card = "rounded-3xl border border-navy-100 bg-white p-5 shadow-[var(--shadow-soft)] sm:p-6";

export function ProfileForms({ user, minLength, focusPassword }: { user: { username: string; displayName: string; locale: string; isAdmin: boolean }; minLength: number; focusPassword: boolean }) {
  const t = useTranslations("profile");
  const [pState, pAction, pPending] = useActionState<FormState, FormData>(updateProfileAction, null);
  const [cState, cAction, cPending] = useActionState<FormState, FormData>(changePasswordAction, null);
  const [dState, dAction, dPending] = useActionState<FormState, FormData>(deleteAccountAction, null);
  const [confirm, setConfirm] = useState("");
  return (
    <>
      <form action={pAction} className={card}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="displayName" className="mb-1.5 block text-sm font-bold">{t("displayName")}</label>
            <input id="displayName" name="displayName" defaultValue={user.displayName} maxLength={60} required className={input} />
          </div>
          <div>
            <p className="mb-1.5 text-sm font-bold">{t("username")}</p>
            <p className="rounded-xl bg-navy-50 px-4 py-3 font-semibold text-navy-700">{user.username}</p>
          </div>
          <div>
            <label htmlFor="locale" className="mb-1.5 block text-sm font-bold">{t("language")}</label>
            <select id="locale" name="locale" defaultValue={user.locale} className={input}>
              {locales.map((l) => (
                <option key={l} value={l}>{localeNames[l]}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-sm font-bold">{t("route")}</p>
            <p className="rounded-xl bg-navy-50 px-4 py-3 font-semibold text-navy-700">{t("routeValue")}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <button disabled={pPending} className="rounded-full bg-sun px-5 py-3 font-display font-extrabold disabled:opacity-60">{t("saveProfile")}</button>
          {pState?.ok && <span role="status" className="text-sm font-bold text-moss">{t("saved")}</span>}
        </div>
      </form>

      <form action={cAction} className={card} id="password">
        <h2 className="font-display text-lg font-extrabold">{t("passwordTitle")}</h2>
        <div className="mt-4 grid gap-4">
          <div>
            <label htmlFor="current" className="mb-1.5 block text-sm font-bold">{t("currentPassword")}</label>
            <input id="current" name="current" type="password" autoComplete="current-password" required className={input} autoFocus={focusPassword} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="next" className="mb-1.5 block text-sm font-bold">{t("newPassword")}</label>
              <input id="next" name="next" type="password" autoComplete="new-password" minLength={minLength} required className={input} />
            </div>
            <div>
              <label htmlFor="repeat" className="mb-1.5 block text-sm font-bold">{t("repeatPassword")}</label>
              <input id="repeat" name="repeat" type="password" autoComplete="new-password" minLength={minLength} required className={input} />
            </div>
          </div>
        </div>
        {cState?.error && (
          <p role="alert" className="mt-3 rounded-xl bg-danger-100 px-4 py-2.5 text-sm font-semibold text-danger">
            {cState.error === "current" ? t("errorCurrent") : cState.error === "mismatch" ? t("errorMismatch") : t("errorShort", { min: minLength })}
          </p>
        )}
        <div className="mt-5 flex items-center gap-3">
          <button disabled={cPending} className="rounded-full bg-navy px-5 py-3 font-bold text-white disabled:opacity-60">{t("changePassword")}</button>
          {cState?.ok && <span role="status" className="text-sm font-bold text-moss">{t("passwordChanged")}</span>}
        </div>
      </form>

      <form action={dAction} className="rounded-3xl border-2 border-danger/30 bg-danger-100/40 p-5 sm:p-6">
        <h2 className="font-display text-lg font-extrabold text-danger">{t("deleteTitle")}</h2>
        <p className="mt-1 text-sm text-navy-700">{t("deleteBody")}</p>
        {user.isAdmin ? (
          <p className="mt-3 text-sm font-semibold">{t("deleteAdminBlocked")}</p>
        ) : (
          <>
            <label htmlFor="confirm" className="mb-1.5 mt-4 block text-sm font-bold">{t("deleteConfirmLabel")}</label>
            <input id="confirm" name="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" className={input} />
            <button
              disabled={dPending || confirm.trim().toUpperCase() !== t("deleteConfirmWord")}
              className="mt-4 rounded-full bg-danger px-5 py-3 font-bold text-white disabled:opacity-40"
              data-testid="delete-account"
            >
              {t("deleteButton")}
            </button>
            {dState?.error && <p role="alert" className="mt-2 text-sm font-semibold text-danger">{t("deleteConfirmLabel")}</p>}
          </>
        )}
      </form>
    </>
  );
}
