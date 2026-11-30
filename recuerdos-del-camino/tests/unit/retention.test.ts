import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DAY = 86_400_000;
const NOW = Date.parse("2027-11-30T10:00:00Z");
let db: typeof import("@/db");
let retention: typeof import("@/lib/privacy/retention");

beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rdc-retention-"));
  process.env.DATABASE_PATH = path.join(dir, "test.db");
  db = await import("@/db");
  retention = await import("@/lib/privacy/retention");
  const d = db.getDb();
  const { schema } = db;
  d.insert(schema.localities).values({ slug: "sarria", name: "Sarria", lat: 42.78, lon: -7.41, stage: 1 }).run();
  d.insert(schema.collections).values({ slug: "c", name: { es: "C" } }).run();
  d.insert(schema.memories)
    .values({ slug: "m", collectionId: 1, number: 1, category: "symbols", localityId: 1, placeName: "Sarria", illustration: "mochila" })
    .run();
  const users = [
    { username: "old", lastSeenAt: NOW - 400 * DAY, role: "user" as const },
    { username: "recent", lastSeenAt: NOW - 10 * DAY, role: "user" as const },
    { username: "never", lastSeenAt: null, createdAt: NOW - 500 * DAY, role: "user" as const },
    { username: "oldadmin", lastSeenAt: NOW - 900 * DAY, role: "admin" as const },
  ];
  for (const u of users) d.insert(schema.users).values({ displayName: u.username, passwordHash: "x", ...u }).run();
  const id = (n: string) => d.select().from(schema.users).all().find((u) => u.username === n)!.id;
  for (const n of ["old", "recent"]) {
    d.insert(schema.userMemories).values({ userId: id(n), memoryId: 1, collectedAt: NOW - 300 * DAY, accuracyBand: "good" }).run();
    d.insert(schema.collectAttempts).values({ userId: id(n), createdAt: NOW - 400 * DAY, result: "ok" }).run();
    d.insert(schema.collectAttempts).values({ userId: id(n), createdAt: NOW - 5 * DAY, result: "ok" }).run();
  }
});

describe("data retention", () => {
  it("deletes only pilgrim accounts inactive for longer than the retention period", () => {
    const r = retention.purgeInactive(NOW, 365);
    expect(r.usersDeleted).toBe(2);
    const names = db.getDb().select().from(db.schema.users).all().map((u) => u.username).sort();
    expect(names).toEqual(["oldadmin", "recent"]);
  });

  it("removes the history of deleted accounts and prunes old attempt logs", () => {
    const d = db.getDb();
    const recent = d.select().from(db.schema.users).all().find((u) => u.username === "recent")!;
    const memories = d.select().from(db.schema.userMemories).all();
    expect(memories.map((m) => m.userId)).toEqual([recent.id]);
    const attempts = d.select().from(db.schema.collectAttempts).all();
    expect(attempts).toHaveLength(1);
    expect(attempts[0].createdAt).toBe(NOW - 5 * DAY);
  });

  it("is idempotent", () => {
    expect(retention.purgeInactive(NOW, 365)).toMatchObject({ usersDeleted: 0, attemptsDeleted: 0 });
  });
});
