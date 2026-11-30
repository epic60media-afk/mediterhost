import "server-only";
import { and, count, desc, eq, gt, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { evaluateCollect, shouldUnlockBonus, type Reading, type EvaluateResult } from "@/lib/geo/engine";
import { getEngineConfig } from "@/lib/data/settings";
import { demoEnabled } from "@/lib/auth/session";

export type CollectOutcome =
  | { status: "ok"; memoryId: number; bonusMemoryId: number | null; accuracyBand: "good" | "fair" }
  | { status: "need_second_reading"; accuracyM: number }
  | { status: "rejected"; reason: string; distanceM?: number; requiredCount?: number; accuracyM?: number };

/** Memories owned by the user that count as "location" memories (bonus excluded). */
function locationMemoriesOwned(userId: number, includeDemo: boolean): Set<number> {
  const db = getDb();
  const rows = db
    .select({ memoryId: schema.userMemories.memoryId, isBonus: schema.memories.isBonus, isDemo: schema.userMemories.isDemo })
    .from(schema.userMemories)
    .innerJoin(schema.memories, eq(schema.memories.id, schema.userMemories.memoryId))
    .where(eq(schema.userMemories.userId, userId))
    .all();
  return new Set(rows.filter((r) => !r.isBonus && (includeDemo || !r.isDemo)).map((r) => r.memoryId));
}

/**
 * Unlocks bonus memories whose threshold is reached. Returns the id of the
 * bonus unlocked now (if any).
 */
export function unlockBonusesIfDue(userId: number, isDemo: boolean, at: number): number | null {
  const db = getDb();
  const includeDemo = demoEnabled();
  const ownedLocation = locationMemoriesOwned(userId, includeDemo).size;
  const bonuses = db
    .select()
    .from(schema.memories)
    .where(and(eq(schema.memories.isBonus, true), ne(schema.memories.status, "archived")))
    .all();
  let unlocked: number | null = null;
  for (const b of bonuses) {
    const already = db
      .select({ c: count() })
      .from(schema.userMemories)
      .where(
        and(
          eq(schema.userMemories.userId, userId),
          eq(schema.userMemories.memoryId, b.id),
          includeDemo ? undefined : eq(schema.userMemories.isDemo, false),
        ),
      )
      .get()!.c;
    if (shouldUnlockBonus(ownedLocation, b.bonusThreshold ?? 0, already > 0)) {
      db.insert(schema.userMemories)
        .values({ userId, memoryId: b.id, milestoneId: null, collectedAt: at, accuracyBand: "auto", isDemo })
        .run();
      unlocked = b.id;
    }
  }
  return unlocked;
}

export function collect(params: { userId: number; memoryId: number; readings: Reading[]; demo: boolean }): CollectOutcome {
  const db = getDb();
  const { userId, memoryId, demo } = params;
  const now = Date.now();
  const cfg = getEngineConfig();

  const memory = db.select().from(schema.memories).where(eq(schema.memories.id, memoryId)).get();
  if (!memory || memory.isBonus) return { status: "rejected", reason: "inactive" };

  const candidates = db
    .select()
    .from(schema.milestones)
    .where(and(eq(schema.milestones.memoryId, memoryId), ne(schema.milestones.status, "archived")))
    .all();
  const milestone = candidates.find((m) => m.status === "active") ?? candidates[0];

  const attemptsLastMinute = db
    .select({ c: count() })
    .from(schema.collectAttempts)
    .where(and(eq(schema.collectAttempts.userId, userId), gt(schema.collectAttempts.createdAt, now - 60_000)))
    .get()!.c;

  const log = (result: string) =>
    db.insert(schema.collectAttempts)
      .values({ userId, milestoneId: milestone?.id ?? null, createdAt: now, result, isDemo: demo })
      .run();

  if (!milestone) {
    log("inactive");
    return { status: "rejected", reason: "inactive" };
  }

  const points = db.select().from(schema.milestonePoints).where(eq(schema.milestonePoints.milestoneId, milestone.id)).all();
  const includeDemo = demoEnabled();
  const previous = db
    .select({ at: schema.userMemories.collectedAt, isDemo: schema.userMemories.isDemo })
    .from(schema.userMemories)
    .where(and(eq(schema.userMemories.userId, userId), eq(schema.userMemories.memoryId, memoryId)))
    .all()
    .filter((p) => includeDemo || !p.isDemo)
    .map((p) => p.at);

  const last = db
    .select({ at: schema.userMemories.collectedAt, lat: schema.milestones.lat, lon: schema.milestones.lon, radiusM: schema.milestones.radiusM })
    .from(schema.userMemories)
    .innerJoin(schema.milestones, eq(schema.milestones.id, schema.userMemories.milestoneId))
    .where(and(eq(schema.userMemories.userId, userId), eq(schema.userMemories.isDemo, false)))
    .orderBy(desc(schema.userMemories.collectedAt))
    .get();

  const result: EvaluateResult = evaluateCollect({
    milestone: {
      id: milestone.id,
      memoryId,
      lat: milestone.lat,
      lon: milestone.lon,
      radiusM: milestone.radiusM,
      status: memory.status !== "active" ? "inactive" : milestone.status,
      activeFrom: milestone.activeFrom,
      activeUntil: milestone.activeUntil,
      repeatRule: milestone.repeatRule,
      requiredCount: milestone.requiredCount,
      points: points.map((p) => ({ lat: p.lat, lon: p.lon, radiusM: p.radiusM, label: p.label })),
    },
    readings: params.readings,
    user: {
      previousCollectsOfMemory: previous,
      locationMemoriesOwned: locationMemoriesOwned(userId, includeDemo).size,
      attemptsLastMinute,
      lastCollect: last ? { milestone: { lat: last.lat, lon: last.lon, radiusM: last.radiusM }, at: last.at } : null,
    },
    now,
    demo,
    config: cfg,
  });

  if (result.status === "need_second_reading") {
    log("second_reading");
    return result;
  }
  if (result.status === "rejected") {
    log(result.reason);
    return { status: "rejected", reason: result.reason, distanceM: result.distanceM, requiredCount: result.requiredCount, accuracyM: result.accuracyM };
  }

  // Valid: store ONLY user, milestone, time and accuracy band. Coordinates are dropped here.
  let bonus: number | null = null;
  db.transaction(() => {
    db.insert(schema.userMemories)
      .values({ userId, memoryId, milestoneId: milestone.id, collectedAt: now, accuracyBand: result.accuracyBand, isDemo: demo })
      .run();
    log("ok");
    bonus = unlockBonusesIfDue(userId, demo, now);
  });
  return { status: "ok", memoryId, bonusMemoryId: bonus, accuracyBand: result.accuracyBand };
}
