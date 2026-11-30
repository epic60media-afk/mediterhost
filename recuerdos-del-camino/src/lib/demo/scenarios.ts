import "server-only";
import { and, asc, eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCollectionId } from "@/lib/data/catalog";

export const SCENARIOS = ["start", "first_stages", "halfway", "almost", "complete"] as const;
export type Scenario = (typeof SCENARIOS)[number];

/** Highest stage reached per scenario (localities are stages 1..7). */
const MAX_STAGE: Record<Scenario, number> = { start: 0, first_stages: 3, halfway: 4, almost: 6, complete: 7 };

export function resetDemo(userId: number) {
  const db = getDb();
  db.transaction(() => {
    db.delete(schema.userMemories).where(and(eq(schema.userMemories.userId, userId), eq(schema.userMemories.isDemo, true))).run();
    db.delete(schema.collectAttempts).where(and(eq(schema.collectAttempts.userId, userId), eq(schema.collectAttempts.isDemo, true))).run();
  });
}

/**
 * Replaces the user's demo collects with the state of a scenario. Collects
 * are spread one stage per day ending today, like a real pilgrimage.
 */
export function applyScenario(userId: number, scenario: Scenario) {
  const db = getDb();
  const maxStage = MAX_STAGE[scenario];
  const collectionId = getCollectionId();
  const rows = db
    .select({ memory: schema.memories, stage: schema.localities.stage })
    .from(schema.memories)
    .innerJoin(schema.localities, eq(schema.localities.id, schema.memories.localityId))
    .where(and(eq(schema.memories.collectionId, collectionId), ne(schema.memories.status, "archived")))
    .orderBy(asc(schema.memories.number))
    .all();
  const milestones = db.select().from(schema.milestones).where(ne(schema.milestones.status, "archived")).all();

  const location = rows.filter((r) => !r.memory.isBonus && r.stage <= maxStage);
  const bonus = rows.filter((r) => r.memory.isBonus);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dayStart = (stage: number) => today.getTime() - (maxStage - stage) * 86_400_000;

  db.transaction(() => {
    resetDemo(userId);
    location.forEach((r, i) => {
      const ms = milestones.find((m) => m.memoryId === r.memory.id);
      // Morning-to-afternoon times within the stage day.
      const at = dayStart(r.stage) + (9 + ((i * 2) % 8)) * 3_600_000 + i * 7 * 60_000;
      db.insert(schema.userMemories)
        .values({ userId, memoryId: r.memory.id, milestoneId: ms?.id ?? null, collectedAt: at, accuracyBand: "good", isDemo: true })
        .run();
    });
    for (const b of bonus) {
      const threshold = b.memory.bonusThreshold ?? 0;
      if (threshold > 0 && location.length >= threshold) {
        const sorted = location
          .map((r, i) => dayStart(r.stage) + (9 + ((i * 2) % 8)) * 3_600_000 + i * 7 * 60_000)
          .sort((a, c) => a - c);
        db.insert(schema.userMemories)
          .values({ userId, memoryId: b.memory.id, milestoneId: null, collectedAt: sorted[threshold - 1], accuracyBand: "auto", isDemo: true })
          .run();
      }
    }
  });
}
