import "server-only";
import { and, desc, eq, gt, ne, notInArray, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

export function getMetrics() {
  const db = getDb();
  const now = Date.now();
  const activeSince = (days: number) =>
    db.select({ c: sql<number>`count(*)` }).from(schema.users).where(gt(schema.users.lastSeenAt, now - days * 86_400_000)).get()!.c;
  const totalUsers = db.select({ c: sql<number>`count(*)` }).from(schema.users).get()!.c;
  const totalCollects = db.select({ c: sql<number>`count(*)` }).from(schema.userMemories).where(eq(schema.userMemories.isDemo, false)).get()!.c;
  const byMemory = db
    .select({ memoryId: schema.userMemories.memoryId, c: sql<number>`count(*)` })
    .from(schema.userMemories)
    .where(eq(schema.userMemories.isDemo, false))
    .groupBy(schema.userMemories.memoryId)
    .all();
  const rejected = db
    .select({ result: schema.collectAttempts.result, c: sql<number>`count(*)` })
    .from(schema.collectAttempts)
    .where(and(eq(schema.collectAttempts.isDemo, false), notInArray(schema.collectAttempts.result, ["ok", "second_reading"])))
    .groupBy(schema.collectAttempts.result)
    .orderBy(desc(sql`count(*)`))
    .all();
  return { active7: activeSince(7), active30: activeSince(30), totalUsers, totalCollects, byMemory, rejected };
}

export function exportRows(kind: "collects" | "attempts" | "users"): string[][] {
  const db = getDb();
  const iso = (t: number | null | undefined) => (t ? new Date(t).toISOString() : "");
  if (kind === "collects") {
    const rows = db
      .select({ at: schema.userMemories.collectedAt, user: schema.users.username, memory: schema.memories.slug, number: schema.memories.number, place: schema.memories.placeName, band: schema.userMemories.accuracyBand })
      .from(schema.userMemories)
      .innerJoin(schema.users, eq(schema.users.id, schema.userMemories.userId))
      .innerJoin(schema.memories, eq(schema.memories.id, schema.userMemories.memoryId))
      .where(eq(schema.userMemories.isDemo, false))
      .orderBy(schema.userMemories.collectedAt)
      .all();
    return [["fecha_hora", "usuario", "recuerdo", "numero", "lugar", "precision"], ...rows.map((r) => [iso(r.at), r.user, r.memory, String(r.number), r.place, r.band])];
  }
  if (kind === "attempts") {
    const rows = db
      .select({ at: schema.collectAttempts.createdAt, user: schema.users.username, milestone: schema.milestones.slug, result: schema.collectAttempts.result })
      .from(schema.collectAttempts)
      .innerJoin(schema.users, eq(schema.users.id, schema.collectAttempts.userId))
      .leftJoin(schema.milestones, eq(schema.milestones.id, schema.collectAttempts.milestoneId))
      .where(and(eq(schema.collectAttempts.isDemo, false), ne(schema.collectAttempts.result, "second_reading")))
      .orderBy(schema.collectAttempts.createdAt)
      .all();
    return [["fecha_hora", "usuario", "hito", "resultado"], ...rows.map((r) => [iso(r.at), r.user, r.milestone ?? "", r.result])];
  }
  const counts = new Map(
    db
      .select({ u: schema.userMemories.userId, c: sql<number>`count(distinct ${schema.userMemories.memoryId})` })
      .from(schema.userMemories)
      .where(eq(schema.userMemories.isDemo, false))
      .groupBy(schema.userMemories.userId)
      .all()
      .map((r) => [r.u, r.c]),
  );
  const users = db.select().from(schema.users).orderBy(schema.users.username).all();
  return [
    ["usuario", "nombre", "rol", "modo_demo", "activo", "idioma", "alta", "ultimo_acceso", "recuerdos"],
    ...users.map((u) => [u.username, u.displayName, u.role, u.canDemo ? "si" : "no", u.active ? "si" : "no", u.locale, iso(u.createdAt), iso(u.lastSeenAt), String(counts.get(u.id) ?? 0)]),
  ];
}

export function toCsv(rows: string[][]): string {
  const esc = (v: string) => (/[",;\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
}
