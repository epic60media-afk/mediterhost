/**
 * Data retention (privacy by design): pilgrim accounts with no activity for
 * RETENTION_DAYS (12 months by default) are deleted together with their
 * collection and attempt log; attempt logs older than that are pruned for
 * everyone. Administrator accounts are never purged automatically.
 * No server-only import: also used by the daily maintenance script.
 */
import { eq, lt } from "drizzle-orm";
import { getDb, schema } from "@/db";

export const DEFAULT_RETENTION_DAYS = 365;

export function retentionDays(): number {
  const n = Number(process.env.RETENTION_DAYS);
  return Number.isFinite(n) && n >= 30 ? Math.round(n) : DEFAULT_RETENTION_DAYS;
}

/** Removes one user and everything linked to them. */
export function deleteUserAndHistory(userId: number) {
  const db = getDb();
  db.transaction(() => {
    db.delete(schema.userMemories).where(eq(schema.userMemories.userId, userId)).run();
    db.delete(schema.collectAttempts).where(eq(schema.collectAttempts.userId, userId)).run();
    db.delete(schema.sessions).where(eq(schema.sessions.userId, userId)).run();
    db.delete(schema.users).where(eq(schema.users.id, userId)).run();
  });
}

export function purgeInactive(now = Date.now(), days = retentionDays()) {
  const db = getDb();
  const cutoff = now - days * 86_400_000;
  const stale = db
    .select({ id: schema.users.id, lastSeenAt: schema.users.lastSeenAt, createdAt: schema.users.createdAt })
    .from(schema.users)
    .where(eq(schema.users.role, "user"))
    .all()
    .filter((u) => (u.lastSeenAt ?? u.createdAt) < cutoff)
    .map((u) => u.id);
  let attempts = 0;
  db.transaction(() => {
    for (const id of stale) deleteUserAndHistory(id);
    attempts = db.delete(schema.collectAttempts).where(lt(schema.collectAttempts.createdAt, cutoff)).run().changes;
    db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, now)).run();
  });
  return { usersDeleted: stale.length, attemptsDeleted: attempts, cutoff };
}

