import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

export type DB = BetterSQLite3Database<typeof schema>;

type Holder = { db?: DB; sqlite?: Database.Database };
const g = globalThis as unknown as { __rdcDb?: Holder };
g.__rdcDb ??= {};

export function databasePath(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATABASE_PATH ?? "./data/recuerdos.db");
}

/** Opens (once) the SQLite database and applies pending migrations. */
export function getDb(): DB {
  const holder = g.__rdcDb!;
  if (holder.db) return holder.db;
  const file = databasePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.resolve(/*turbopackIgnore: true*/ process.cwd(), "drizzle") });
  holder.db = db;
  holder.sqlite = sqlite;
  return db;
}

export function getSqlite(): Database.Database {
  getDb();
  return g.__rdcDb!.sqlite!;
}

export { schema };
