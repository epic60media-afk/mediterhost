import { sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
  index,
  primaryKey,
} from "drizzle-orm/sqlite-core";

const now = sql`(unixepoch() * 1000)`;

/* ------------------------------------------------------------------ */
/* Users & sessions                                                    */
/* ------------------------------------------------------------------ */

export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    username: text("username").notNull(),
    displayName: text("display_name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["admin", "user"] }).notNull().default("user"),
    canDemo: integer("can_demo", { mode: "boolean" }).notNull().default(false),
    locale: text("locale", { enum: ["es", "en", "gl"] }).notNull().default("es"),
    route: text("route").notNull().default("camino-frances"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    mustChangePassword: integer("must_change_password", { mode: "boolean" })
      .notNull()
      .default(true),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    lockedUntil: integer("locked_until", { mode: "number" }),
    createdAt: integer("created_at", { mode: "number" }).notNull().default(now),
    lastLoginAt: integer("last_login_at", { mode: "number" }),
    lastSeenAt: integer("last_seen_at", { mode: "number" }),
  },
  (t) => [uniqueIndex("users_username_idx").on(t.username)],
);

export const sessions = sqliteTable(
  "sessions",
  {
    // sha256 of the random token stored in the cookie
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "number" }).notNull().default(now),
    expiresAt: integer("expires_at", { mode: "number" }).notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

export const localities = sqliteTable(
  "localities",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    lat: real("lat").notNull(),
    lon: real("lon").notNull(),
    stage: integer("stage").notNull(), // 1..7 order along the route
    kmToSantiago: real("km_to_santiago"),
  },
  (t) => [uniqueIndex("localities_slug_idx").on(t.slug)],
);

export const collections = sqliteTable(
  "collections",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    route: text("route").notNull().default("camino-frances"),
    // JSON: { es, en, gl }
    name: text("name", { mode: "json" }).$type<Record<string, string>>().notNull(),
  },
  (t) => [uniqueIndex("collections_slug_idx").on(t.slug)],
);

export type Category = "heritage" | "symbols" | "history";
export type Rarity = "common" | "special" | "legendary";
export type ExtraType =
  | "tips"
  | "history"
  | "quiz"
  | "gastronomy"
  | "credential"
  | "motivation"
  | "final"
  | "heritage"
  | "symbol";

export const memories = sqliteTable(
  "memories",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    collectionId: integer("collection_id")
      .notNull()
      .references(() => collections.id),
    number: integer("number").notNull(),
    category: text("category").$type<Category>().notNull(),
    rarity: text("rarity").$type<Rarity>().notNull().default("common"),
    localityId: integer("locality_id")
      .notNull()
      .references(() => localities.id),
    placeName: text("place_name").notNull(),
    illustration: text("illustration").notNull(),
    extraType: text("extra_type").$type<ExtraType>().notNull().default("history"),
    isMain: integer("is_main", { mode: "boolean" }).notNull().default(false),
    isBonus: integer("is_bonus", { mode: "boolean" }).notNull().default(false),
    // bonus memories unlock automatically after N location memories
    bonusThreshold: integer("bonus_threshold"),
    status: text("status", { enum: ["active", "inactive", "archived"] })
      .notNull()
      .default("active"),
    createdAt: integer("created_at", { mode: "number" }).notNull().default(now),
    updatedAt: integer("updated_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [uniqueIndex("memories_slug_idx").on(t.slug)],
);

export type QuizQuestion = { q: string; options: string[]; answer: number; explain?: string };

export const memoryTranslations = sqliteTable(
  "memory_translations",
  {
    memoryId: integer("memory_id")
      .notNull()
      .references(() => memories.id, { onDelete: "cascade" }),
    locale: text("locale", { enum: ["es", "en", "gl"] }).notNull(),
    title: text("title").notNull(),
    teaser: text("teaser").notNull().default(""),
    story: text("story").notNull().default(""),
    curiosities: text("curiosities", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
    extraTitle: text("extra_title").notNull().default(""),
    extraBody: text("extra_body").notNull().default(""),
    quiz: text("quiz", { mode: "json" }).$type<QuizQuestion[]>(),
    recommendation: text("recommendation").notNull().default(""),
    unlockHint: text("unlock_hint").notNull().default(""),
  },
  (t) => [primaryKey({ columns: [t.memoryId, t.locale] })],
);

export const photos = sqliteTable(
  "photos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    memoryId: integer("memory_id")
      .notNull()
      .references(() => memories.id, { onDelete: "cascade" }),
    src: text("src").notNull(), // /photos/x.webp (bundled) or /uploads/x.webp (uploaded)
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    author: text("author").notNull().default(""),
    license: text("license").notNull().default(""),
    licenseUrl: text("license_url").notNull().default(""),
    sourceUrl: text("source_url").notNull().default(""),
    caption: text("caption", { mode: "json" }).$type<Record<string, string>>().notNull().default(sql`'{}'`),
    sortOrder: integer("sort_order").notNull().default(0),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    seedKey: text("seed_key"),
  },
  (t) => [index("photos_memory_idx").on(t.memoryId)],
);

/* ------------------------------------------------------------------ */
/* Milestones (hitos): the geographic rule that delivers a memory      */
/* ------------------------------------------------------------------ */

export const milestones = sqliteTable(
  "milestones",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    memoryId: integer("memory_id")
      .notNull()
      .references(() => memories.id),
    route: text("route").notNull().default("camino-frances"),
    lat: real("lat").notNull(),
    lon: real("lon").notNull(),
    radiusM: integer("radius_m").notNull().default(400),
    activeFrom: integer("active_from", { mode: "number" }),
    activeUntil: integer("active_until", { mode: "number" }),
    status: text("status", { enum: ["active", "inactive", "archived"] })
      .notNull()
      .default("active"),
    repeatRule: text("repeat_rule", { enum: ["once", "daily", "unlimited"] })
      .notNull()
      .default("once"),
    requiredCount: integer("required_count").notNull().default(0),
    createdAt: integer("created_at", { mode: "number" }).notNull().default(now),
    updatedAt: integer("updated_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [uniqueIndex("milestones_slug_idx").on(t.slug), index("milestones_memory_idx").on(t.memoryId)],
);

export const milestonePoints = sqliteTable(
  "milestone_points",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    milestoneId: integer("milestone_id")
      .notNull()
      .references(() => milestones.id, { onDelete: "cascade" }),
    label: text("label").notNull().default(""),
    lat: real("lat").notNull(),
    lon: real("lon").notNull(),
    radiusM: integer("radius_m"),
  },
  (t) => [index("milestone_points_ms_idx").on(t.milestoneId)],
);

/* ------------------------------------------------------------------ */
/* Collection state. NOTE: no coordinates are ever stored.             */
/* ------------------------------------------------------------------ */

export const userMemories = sqliteTable(
  "user_memories",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    memoryId: integer("memory_id")
      .notNull()
      .references(() => memories.id),
    milestoneId: integer("milestone_id").references(() => milestones.id),
    collectedAt: integer("collected_at", { mode: "number" }).notNull(),
    accuracyBand: text("accuracy_band", { enum: ["good", "fair", "auto"] }).notNull(),
    isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("user_memories_user_idx").on(t.userId), index("user_memories_memory_idx").on(t.memoryId)],
);

export const collectAttempts = sqliteTable(
  "collect_attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    milestoneId: integer("milestone_id").references(() => milestones.id),
    createdAt: integer("created_at", { mode: "number" }).notNull(),
    result: text("result").notNull(),
    isDemo: integer("is_demo", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("attempts_user_time_idx").on(t.userId, t.createdAt)],
);

/* ------------------------------------------------------------------ */
/* Editable site texts and settings                                    */
/* ------------------------------------------------------------------ */

export const siteTexts = sqliteTable(
  "site_texts",
  {
    key: text("key").notNull(),
    locale: text("locale", { enum: ["es", "en", "gl"] }).notNull(),
    value: text("value").notNull(),
    updatedAt: integer("updated_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [primaryKey({ columns: [t.key, t.locale] })],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
