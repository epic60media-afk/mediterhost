import "server-only";
import crypto from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, lt } from "drizzle-orm";
import { getDb, schema } from "@/db";

export const SESSION_COOKIE = "rdc_session";
const SESSION_DAYS = 30;

export type SessionUser = typeof schema.users.$inferSelect;

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

/** Cookies are `secure` whenever the request reached us over HTTPS (e.g. the public tunnel). */
export async function isSecureRequest(): Promise<boolean> {
  const forced = (process.env.COOKIE_SECURE ?? "auto").toLowerCase();
  if (forced === "true") return true;
  if (forced === "false") return false;
  const h = await headers();
  // Requests arriving through the HTTPS tunnel (Tailscale Funnel) are always HTTPS.
  if (h.get("tailscale-funnel-request")) return true;
  // The tunnel's proxy sets X-Forwarded-Proto: https (Next.js fills it with "http" otherwise).
  const proto = h.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  const host = (h.get("host") ?? "").split(":")[0];
  if (host === "localhost" || host === "127.0.0.1" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return false;
  return true;
}

export async function createSession(userId: number): Promise<void> {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + SESSION_DAYS * 86_400_000;
  db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt }).run();
  // Opportunistic cleanup of expired sessions.
  db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, Date.now())).run();
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: await isSecureRequest(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) getDb().delete(schema.sessions).where(eq(schema.sessions.id, sha256(token))).run();
  store.delete(SESSION_COOKIE);
}

export function destroyAllSessionsOf(userId: number): void {
  getDb().delete(schema.sessions).where(eq(schema.sessions.userId, userId)).run();
}

/** Current user for this request (memoised per request). */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const row = db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, Date.now())))
    .get();
  if (!row || !row.user.active) return null;
  const now = Date.now();
  if (!row.user.lastSeenAt || now - row.user.lastSeenAt > 5 * 60_000) {
    db.update(schema.users).set({ lastSeenAt: now }).where(eq(schema.users.id, row.user.id)).run();
  }
  return row.user;
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}

export function demoEnabled(): boolean {
  return (process.env.DEMO_MODE_ENABLED ?? "false").toLowerCase() === "true";
}

export function canUseDemo(user: Pick<SessionUser, "canDemo"> | null): boolean {
  return !!user && demoEnabled() && user.canDemo;
}
