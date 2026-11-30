"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { destroyAllSessionsOf, destroySession, isSecureRequest, requireUser } from "@/lib/auth/session";
import { hashPassword, PASSWORD_MIN_LENGTH, verifyPassword } from "@/lib/auth/password";
import { isLocale, LOCALE_COOKIE } from "@/i18n/config";

export type FormState = { ok?: boolean; error?: string } | null;

export async function updateProfileAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const displayName = String(fd.get("displayName") ?? "").trim().slice(0, 60);
  const locale = String(fd.get("locale") ?? "");
  if (!displayName) return { error: "name" };
  const set: Partial<typeof schema.users.$inferInsert> = { displayName };
  if (isLocale(locale)) {
    set.locale = locale;
    (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 365 * 86_400, sameSite: "lax", secure: await isSecureRequest() });
  }
  getDb().update(schema.users).set(set).where(eq(schema.users.id, user.id)).run();
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function changePasswordAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const repeat = String(fd.get("repeat") ?? "");
  if (!(await verifyPassword(user.passwordHash, current))) return { error: "current" };
  if (next.length < PASSWORD_MIN_LENGTH) return { error: "short" };
  if (next !== repeat) return { error: "mismatch" };
  getDb()
    .update(schema.users)
    .set({ passwordHash: await hashPassword(next), mustChangePassword: false })
    .where(eq(schema.users.id, user.id))
    .run();
  return { ok: true };
}

export async function dismissFirstLoginAction() {
  const user = await requireUser();
  getDb().update(schema.users).set({ mustChangePassword: false }).where(eq(schema.users.id, user.id)).run();
  redirect("/");
}

/** Privacy requirement: removes the user, their collection and every attempt log. */
export async function deleteAccountAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  if (user.role === "admin") return { error: "admin" };
  const word = String(fd.get("confirm") ?? "").trim().toUpperCase();
  if (!["BORRAR", "DELETE"].includes(word)) return { error: "confirm" };
  const db = getDb();
  db.transaction(() => {
    db.delete(schema.userMemories).where(eq(schema.userMemories.userId, user.id)).run();
    db.delete(schema.collectAttempts).where(eq(schema.collectAttempts.userId, user.id)).run();
    destroyAllSessionsOf(user.id);
    db.delete(schema.users).where(eq(schema.users.id, user.id)).run();
  });
  await destroySession();
  redirect("/login");
}
