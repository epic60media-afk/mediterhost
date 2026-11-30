"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createUserAction, deleteUserAction, resetPasswordAction, setUserActiveAction, unlockUserAction, updateUserAction, type AdminState } from "@/lib/actions/admin";
import { locales, localeNames } from "@/i18n/config";
import { Icon } from "@/components/Icon";

const input = "w-full rounded-xl border border-navy-300 bg-white px-3 py-2.5 outline-none focus:border-navy focus:ring-4 focus:ring-sun/40";

function PasswordReveal({ state, title }: { state: AdminState; title: string }) {
  if (!state?.password) return null;
  return (
    <div role="status" className="mt-3 rounded-xl border-2 border-sun bg-sun-50 p-3 text-sm" data-testid="password-reveal">
      <p className="font-bold">{title}</p>
      <p className="mt-1 font-mono text-base">
        <span className="font-sans font-semibold">{state.username}</span> · <strong data-testid="password-value">{state.password}</strong>
      </p>
    </div>
  );
}

export function CreateUserForm() {
  const t = useTranslations("admin.users");
  const [state, action, pending] = useActionState<AdminState, FormData>(createUserAction, null);
  return (
    <form action={action} className="rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
      <h2 className="font-display text-lg font-extrabold">{t("new")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="username" required placeholder={t("username")} aria-label={t("username")} className={input} autoCapitalize="none" data-testid="new-username" />
        <input name="displayName" placeholder={t("displayName")} aria-label={t("displayName")} className={input} />
        <select name="role" aria-label={t("role")} className={input} defaultValue="user">
          <option value="user">{t("roleUser")}</option>
          <option value="admin">{t("roleAdmin")}</option>
        </select>
        <select name="locale" aria-label={t("locale")} className={input} defaultValue="es">
          {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="canDemo" className="h-5 w-5 accent-[#002453]" /> {t("canDemo")}
        </label>
      </div>
      <button disabled={pending} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sun px-5 py-2.5 font-display font-extrabold" data-testid="create-user">
        <Icon name="plus" size={16} /> {t("create")}
      </button>
      {state?.error && <p role="alert" className="mt-2 text-sm font-bold text-danger">{state.error === "exists" ? t("errorExists") : t("errorUsername")}</p>}
      <PasswordReveal state={state} title={t("created")} />
    </form>
  );
}

export type AdminUserRow = {
  id: number;
  username: string;
  displayName: string;
  role: "admin" | "user";
  canDemo: boolean;
  locale: string;
  active: boolean;
  locked: boolean;
  lastSeen: string;
  collected: number;
  self: boolean;
};

export function UserRow({ u }: { u: AdminUserRow }) {
  const t = useTranslations("admin.users");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateUserAction, null);
  const [rState, rAction, rPending] = useActionState<AdminState, FormData>(resetPasswordAction, null);
  return (
    <li className={`rounded-2xl bg-white p-4 shadow-[var(--shadow-soft)] ${u.active ? "" : "opacity-70"}`} data-testid={`user-${u.username}`}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-display font-extrabold">{u.username}</p>
        {u.self && <span className="text-xs text-navy-500">{t("self")}</span>}
        <span className="rounded-full bg-navy-50 px-2 py-0.5 text-xs font-bold">{u.role === "admin" ? t("roleAdmin") : t("roleUser")}</span>
        {!u.active && <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-bold">✕ {t("active")}</span>}
        {u.locked && <span className="rounded-full bg-danger-100 px-2 py-0.5 text-xs font-bold text-danger">{t("locked")}</span>}
        <span className="ml-auto text-xs font-semibold text-navy-500">
          {t("collected")}: {u.collected} · {t("lastSeen")}: {u.lastSeen}
        </span>
      </div>
      <form action={action} className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto_auto]">
        <input type="hidden" name="id" value={u.id} />
        <input name="displayName" defaultValue={u.displayName} aria-label={t("displayName")} className={input} />
        <select name="role" defaultValue={u.role} aria-label={t("role")} className={input} disabled={u.self}>
          <option value="user">{t("roleUser")}</option>
          <option value="admin">{t("roleAdmin")}</option>
        </select>
        <select name="locale" defaultValue={u.locale} aria-label={t("locale")} className={input}>
          {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" name="canDemo" defaultChecked={u.canDemo} className="h-5 w-5 accent-[#002453]" /> {t("canDemo")}
        </label>
        <button disabled={pending} className="rounded-full bg-sun px-4 py-2 text-sm font-extrabold">{state?.ok ? "✓" : t("save")}</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2 border-t border-navy-50 pt-3">
        <form action={rAction}>
          <input type="hidden" name="id" value={u.id} />
          <button disabled={rPending} className="inline-flex items-center gap-1.5 rounded-full border border-navy-100 px-3.5 py-2 text-sm font-bold">
            <Icon name="refresh" size={15} /> {t("resetPassword")}
          </button>
        </form>
        {!u.self && (
          <form action={setUserActiveAction}>
            <input type="hidden" name="id" value={u.id} />
            <input type="hidden" name="active" value={u.active ? "0" : "1"} />
            <button className="rounded-full border border-navy-100 px-3.5 py-2 text-sm font-bold">{u.active ? t("deactivate") : t("activate")}</button>
          </form>
        )}
        {!u.self && u.role !== "admin" && (
          <form
            action={deleteUserAction}
            onSubmit={(e) => {
              if (!window.confirm(t("deleteConfirm", { username: u.username }))) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={u.id} />
            <button className="inline-flex items-center gap-1.5 rounded-full border border-danger/40 px-3.5 py-2 text-sm font-bold text-danger" data-testid={`delete-user-${u.username}`}>
              <Icon name="trash" size={15} /> {t("delete")}
            </button>
          </form>
        )}
        {u.locked && (
          <form action={unlockUserAction}>
            <input type="hidden" name="id" value={u.id} />
            <button className="rounded-full border border-navy-100 px-3.5 py-2 text-sm font-bold">{t("unlock")}</button>
          </form>
        )}
      </div>
      <PasswordReveal state={rState} title={t("resetDone")} />
    </li>
  );
}
