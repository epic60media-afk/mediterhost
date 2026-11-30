import "server-only";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { hashPassword, verifyPassword } from "./password";

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

// Hash of a random string, used to equalise timing for unknown usernames.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hashPassword(crypto.randomUUID()));

export type LoginResult =
  | { ok: true; userId: number; locale: string }
  | { ok: false; reason: "invalid" | "locked" | "inactive"; minutes?: number };

export function normalizeUsername(u: string): string {
  return u.trim().toLowerCase();
}

export async function attemptLogin(usernameRaw: string, password: string): Promise<LoginResult> {
  const db = getDb();
  const username = normalizeUsername(usernameRaw);
  const user = db.select().from(schema.users).where(eq(schema.users.username, username)).get();
  if (!user) {
    await verifyPassword(await getDummyHash(), password);
    return { ok: false, reason: "invalid" };
  }
  const now = Date.now();
  if (user.lockedUntil && user.lockedUntil > now) {
    return { ok: false, reason: "locked", minutes: Math.ceil((user.lockedUntil - now) / 60_000) };
  }
  const valid = await verifyPassword(user.passwordHash, password);
  if (!valid) {
    const failed = user.failedAttempts + 1;
    const lock = failed >= MAX_FAILED_ATTEMPTS;
    db.update(schema.users)
      .set({ failedAttempts: lock ? 0 : failed, lockedUntil: lock ? now + LOCK_MINUTES * 60_000 : null })
      .where(eq(schema.users.id, user.id))
      .run();
    return lock ? { ok: false, reason: "locked", minutes: LOCK_MINUTES } : { ok: false, reason: "invalid" };
  }
  if (!user.active) return { ok: false, reason: "inactive" };
  db.update(schema.users)
    .set({ failedAttempts: 0, lockedUntil: null, lastLoginAt: now, lastSeenAt: now })
    .where(eq(schema.users.id, user.id))
    .run();
  return { ok: true, userId: user.id, locale: user.locale };
}
