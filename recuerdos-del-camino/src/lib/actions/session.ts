"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { attemptLogin } from "@/lib/auth/login";
import { createSession, destroySession, getCurrentUser, isSecureRequest } from "@/lib/auth/session";
import { isLocale, LOCALE_COOKIE } from "@/i18n/config";

async function setLocaleCookie(locale: string) {
  const store = await cookies();
  store.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 365 * 86_400, sameSite: "lax", secure: await isSecureRequest() });
}

export type LoginState = { error?: "invalid" | "locked" | "inactive"; minutes?: number } | null;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { error: "invalid" };
  const res = await attemptLogin(username, password);
  if (!res.ok) return { error: res.reason, minutes: res.minutes };
  await createSession(res.userId);
  await setLocaleCookie(res.locale);
  const user = getDb().select().from(schema.users).where(eq(schema.users.id, res.userId)).get();
  redirect(user?.mustChangePassword ? "/perfil?bienvenida=1" : "/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

/** Changes the interface language; persists it in the profile when logged in. */
export async function setLocaleAction(locale: string, path = "/") {
  if (!isLocale(locale)) return;
  await setLocaleCookie(locale);
  const user = await getCurrentUser();
  if (user) getDb().update(schema.users).set({ locale }).where(eq(schema.users.id, user.id)).run();
  revalidatePath(path);
}
