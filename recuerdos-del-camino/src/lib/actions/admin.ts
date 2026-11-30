"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, max } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin, destroyAllSessionsOf } from "@/lib/auth/session";
import { generatePassword, hashPassword } from "@/lib/auth/password";
import { normalizeUsername } from "@/lib/auth/login";
import { saveOptimizedImage } from "@/lib/admin/uploads";
import { deleteUserAndHistory } from "@/lib/privacy/retention";
import { setSetting, setSiteText, SETTING_KEYS, SITE_TEXT_KEYS, type SettingKey, type SiteTextKey } from "@/lib/data/settings";
import { locales, type Locale } from "@/i18n/config";
import type { Category, ExtraType, QuizQuestion, Rarity } from "@/db/schema";

export type AdminState = { ok?: boolean; error?: string; password?: string; username?: string } | null;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => {
  const v = Number(str(fd, k).replace(",", "."));
  return Number.isFinite(v) ? v : NaN;
};
const dateOrNull = (fd: FormData, k: string) => {
  const v = str(fd, k);
  if (!v) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};

/** Copy of a row without the given keys (used when duplicating). */
function omit<T extends object, K extends keyof T>(row: T, ...keys: K[]): Omit<T, K> {
  const copy = { ...row };
  for (const k of keys) delete copy[k];
  return copy;
}

function touch(memoryId: number) {
  getDb().update(schema.memories).set({ updatedAt: Date.now() }).where(eq(schema.memories.id, memoryId)).run();
  revalidatePath("/", "layout");
}

/* ------------------------------ memories ------------------------------ */

export async function setMemoryStatusAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = str(fd, "status") as "active" | "inactive" | "archived";
  if (!["active", "inactive", "archived"].includes(status)) return;
  const db = getDb();
  db.transaction(() => {
    db.update(schema.memories).set({ status, updatedAt: Date.now() }).where(eq(schema.memories.id, id)).run();
    db.update(schema.milestones).set({ status, updatedAt: Date.now() }).where(eq(schema.milestones.memoryId, id)).run();
  });
  revalidatePath("/", "layout");
}

export async function duplicateMemoryAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const db = getDb();
  const m = db.select().from(schema.memories).where(eq(schema.memories.id, id)).get();
  if (!m) return;
  let newId = 0;
  db.transaction(() => {
    const nextNumber = (db.select({ n: max(schema.memories.number) }).from(schema.memories).get()?.n ?? 0) + 1;
    let slug = `${m.slug}-copia`;
    for (let i = 2; db.select().from(schema.memories).where(eq(schema.memories.slug, slug)).get(); i++) slug = `${m.slug}-copia-${i}`;
    const rest = omit(m, "id", "createdAt", "updatedAt");
    newId = Number(
      db.insert(schema.memories).values({ ...rest, slug, number: nextNumber, status: "inactive", isMain: false }).run().lastInsertRowid,
    );
    for (const tr of db.select().from(schema.memoryTranslations).where(eq(schema.memoryTranslations.memoryId, id)).all()) {
      db.insert(schema.memoryTranslations).values({ ...tr, memoryId: newId, title: `${tr.title} (2)` }).run();
    }
    for (const ms of db.select().from(schema.milestones).where(eq(schema.milestones.memoryId, id)).all()) {
      const msId = ms.id;
      const msRest = omit(ms, "id", "createdAt", "updatedAt");
      const newMs = Number(
        db.insert(schema.milestones).values({ ...msRest, slug: `${ms.slug}-${slug}`, memoryId: newId, status: "inactive" }).run().lastInsertRowid,
      );
      for (const p of db.select().from(schema.milestonePoints).where(eq(schema.milestonePoints.milestoneId, msId)).all()) {
        db.insert(schema.milestonePoints).values({ ...omit(p, "id"), milestoneId: newMs }).run();
      }
    }
    for (const ph of db.select().from(schema.photos).where(eq(schema.photos.memoryId, id)).all()) {
      db.insert(schema.photos).values({ ...omit(ph, "id"), memoryId: newId, seedKey: null }).run();
    }
  });
  revalidatePath("/admin/recuerdos");
  redirect(`/admin/recuerdos/${newId}?dup=1`);
}

export async function createMemoryAction() {
  await requireAdmin();
  const db = getDb();
  const collection = db.select().from(schema.collections).get();
  const loc = db.select().from(schema.localities).get();
  if (!collection || !loc) return;
  const nextNumber = (db.select({ n: max(schema.memories.number) }).from(schema.memories).get()?.n ?? 0) + 1;
  let slug = `nuevo-recuerdo`;
  for (let i = 2; db.select().from(schema.memories).where(eq(schema.memories.slug, slug)).get(); i++) slug = `nuevo-recuerdo-${i}`;
  let id = 0;
  db.transaction(() => {
    id = Number(
      db
        .insert(schema.memories)
        .values({
          slug,
          collectionId: collection.id,
          number: nextNumber,
          category: "heritage",
          rarity: "common",
          localityId: loc.id,
          placeName: loc.name,
          illustration: "mojon",
          extraType: "heritage",
          status: "inactive",
        })
        .run().lastInsertRowid,
    );
    for (const l of locales) db.insert(schema.memoryTranslations).values({ memoryId: id, locale: l, title: slug }).run();
    db.insert(schema.milestones)
      .values({ slug: `hito-${slug}`, memoryId: id, lat: loc.lat, lon: loc.lon, radiusM: 250, status: "inactive" })
      .run();
  });
  redirect(`/admin/recuerdos/${id}`);
}

export async function updateMemoryGeneralAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const slug = str(fd, "slug").toLowerCase();
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return { error: "slug" };
  const db = getDb();
  const clash = db.select().from(schema.memories).where(eq(schema.memories.slug, slug)).get();
  if (clash && clash.id !== id) return { error: "slug" };
  const isBonus = fd.get("isBonus") === "on";
  db.update(schema.memories)
    .set({
      slug,
      number: Math.max(1, Math.round(num(fd, "number")) || 1),
      category: str(fd, "category") as Category,
      rarity: str(fd, "rarity") as Rarity,
      localityId: Number(fd.get("localityId")),
      placeName: str(fd, "placeName").slice(0, 80),
      illustration: str(fd, "illustration"),
      extraType: str(fd, "extraType") as ExtraType,
      isMain: fd.get("isMain") === "on",
      isBonus,
      bonusThreshold: isBonus ? Math.max(1, Math.round(num(fd, "bonusThreshold")) || 5) : null,
      updatedAt: Date.now(),
    })
    .where(eq(schema.memories.id, id))
    .run();
  touch(id);
  return { ok: true };
}

export async function updateLocationAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const memoryId = Number(fd.get("memoryId"));
  const lat = num(fd, "lat");
  const lon = num(fd, "lon");
  const radiusM = Math.round(num(fd, "radiusM"));
  if (!(lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) || !(radiusM >= 10 && radiusM <= 5000)) return { error: "coords" };
  let points: { label: string; lat: number; lon: number; radiusM: number | null }[] = [];
  try {
    points = (JSON.parse(str(fd, "points") || "[]") as typeof points).filter(
      (p) => Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180,
    );
  } catch {
    return { error: "coords" };
  }
  const db = getDb();
  const ms = db.select().from(schema.milestones).where(eq(schema.milestones.memoryId, memoryId)).get();
  if (!ms) return { error: "coords" };
  db.transaction(() => {
    db.update(schema.milestones).set({ lat, lon, radiusM, updatedAt: Date.now() }).where(eq(schema.milestones.id, ms.id)).run();
    db.delete(schema.milestonePoints).where(eq(schema.milestonePoints.milestoneId, ms.id)).run();
    for (const p of points)
      db.insert(schema.milestonePoints)
        .values({ milestoneId: ms.id, label: String(p.label ?? "").slice(0, 60), lat: p.lat, lon: p.lon, radiusM: p.radiusM && p.radiusM > 0 ? Math.round(p.radiusM) : null })
        .run();
  });
  touch(memoryId);
  return { ok: true };
}

export async function updateRulesAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const memoryId = Number(fd.get("memoryId"));
  const status = str(fd, "status") as "active" | "inactive" | "archived";
  const repeatRule = str(fd, "repeatRule") as "once" | "daily" | "unlimited";
  const db = getDb();
  db.transaction(() => {
    db.update(schema.milestones)
      .set({
        status,
        repeatRule,
        activeFrom: dateOrNull(fd, "activeFrom"),
        activeUntil: dateOrNull(fd, "activeUntil"),
        requiredCount: Math.max(0, Math.round(num(fd, "requiredCount")) || 0),
        updatedAt: Date.now(),
      })
      .where(eq(schema.milestones.memoryId, memoryId))
      .run();
    db.update(schema.memories).set({ status }).where(eq(schema.memories.id, memoryId)).run();
  });
  touch(memoryId);
  return { ok: true };
}

/** Quiz lines: "question | option A | option B | option C | 2" */
function parseQuiz(text: string): QuizQuestion[] | null {
  const qs = text
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((parts) => parts.length >= 4)
    .map((parts) => {
      const answer = Math.max(1, Math.min(parts.length - 2, Number(parts[parts.length - 1]) || 1)) - 1;
      return { q: parts[0], options: parts.slice(1, -1), answer };
    });
  return qs.length ? qs : null;
}

export async function updateTextsAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const memoryId = Number(fd.get("memoryId"));
  const db = getDb();
  db.transaction(() => {
    for (const l of locales) {
      const v = (k: string) => str(fd, `${l}.${k}`);
      const row = {
        title: v("title") || "—",
        teaser: v("teaser"),
        story: v("story"),
        curiosities: v("curiosities").split("\n").map((x) => x.trim()).filter(Boolean),
        extraTitle: v("extraTitle"),
        extraBody: String(fd.get(`${l}.extraBody`) ?? "").trim(),
        quiz: parseQuiz(String(fd.get(`${l}.quiz`) ?? "")),
        recommendation: v("recommendation"),
        unlockHint: v("unlockHint"),
      };
      db.insert(schema.memoryTranslations)
        .values({ memoryId, locale: l, ...row })
        .onConflictDoUpdate({ target: [schema.memoryTranslations.memoryId, schema.memoryTranslations.locale], set: row })
        .run();
    }
  });
  touch(memoryId);
  return { ok: true };
}

export async function uploadPhotoAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const memoryId = Number(fd.get("memoryId"));
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "file" };
  try {
    const img = await saveOptimizedImage(file);
    const db = getDb();
    const replaceId = Number(fd.get("replaceId") || 0);
    if (replaceId) {
      db.update(schema.photos).set(img).where(and(eq(schema.photos.id, replaceId), eq(schema.photos.memoryId, memoryId))).run();
    } else {
      const order = db.select({ n: max(schema.photos.sortOrder) }).from(schema.photos).where(eq(schema.photos.memoryId, memoryId)).get()?.n ?? 0;
      db.insert(schema.photos)
        .values({ memoryId, ...img, author: str(fd, "author"), license: str(fd, "license"), licenseUrl: str(fd, "licenseUrl"), sourceUrl: str(fd, "sourceUrl"), sortOrder: order + 1 })
        .run();
    }
  } catch {
    return { error: "file" };
  }
  touch(memoryId);
  return { ok: true };
}

export async function updatePhotoAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const caption: Record<string, string> = {};
  for (const l of locales) caption[l] = str(fd, `caption.${l}`);
  const db = getDb();
  const ph = db.select().from(schema.photos).where(eq(schema.photos.id, id)).get();
  if (!ph) return { error: "photo" };
  db.update(schema.photos)
    .set({
      author: str(fd, "author"),
      license: str(fd, "license"),
      licenseUrl: str(fd, "licenseUrl"),
      sourceUrl: str(fd, "sourceUrl"),
      caption,
      sortOrder: Math.round(num(fd, "sortOrder")) || 0,
    })
    .where(eq(schema.photos.id, id))
    .run();
  touch(ph.memoryId);
  return { ok: true };
}

export async function togglePhotoAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const db = getDb();
  const ph = db.select().from(schema.photos).where(eq(schema.photos.id, id)).get();
  if (!ph) return;
  db.update(schema.photos).set({ active: !ph.active }).where(eq(schema.photos.id, id)).run();
  touch(ph.memoryId);
}

/* -------------------------------- users ------------------------------- */

export async function createUserAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const username = normalizeUsername(str(fd, "username"));
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) return { error: "username" };
  const db = getDb();
  if (db.select().from(schema.users).where(eq(schema.users.username, username)).get()) return { error: "exists" };
  const password = generatePassword();
  const locale = str(fd, "locale");
  db.insert(schema.users)
    .values({
      username,
      displayName: str(fd, "displayName").slice(0, 60) || username,
      passwordHash: await hashPassword(password),
      role: str(fd, "role") === "admin" ? "admin" : "user",
      canDemo: fd.get("canDemo") === "on",
      locale: (locales as readonly string[]).includes(locale) ? (locale as Locale) : "es",
      mustChangePassword: true,
    })
    .run();
  revalidatePath("/admin/usuarios");
  return { ok: true, password, username };
}

export async function updateUserAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  const me = await requireAdmin();
  const id = Number(fd.get("id"));
  const locale = str(fd, "locale");
  const role = str(fd, "role") === "admin" ? "admin" : "user";
  getDb()
    .update(schema.users)
    .set({
      displayName: str(fd, "displayName").slice(0, 60),
      role: id === me.id ? "admin" : role,
      canDemo: fd.get("canDemo") === "on",
      locale: (locales as readonly string[]).includes(locale) ? (locale as Locale) : "es",
    })
    .where(eq(schema.users.id, id))
    .run();
  revalidatePath("/admin/usuarios");
  return { ok: true };
}

export async function resetPasswordAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const password = generatePassword();
  const db = getDb();
  const u = db.select().from(schema.users).where(eq(schema.users.id, id)).get();
  if (!u) return { error: "user" };
  db.update(schema.users)
    .set({ passwordHash: await hashPassword(password), mustChangePassword: true, failedAttempts: 0, lockedUntil: null })
    .where(eq(schema.users.id, id))
    .run();
  destroyAllSessionsOf(id);
  return { ok: true, password, username: u.username };
}

export async function setUserActiveAction(fd: FormData) {
  const me = await requireAdmin();
  const id = Number(fd.get("id"));
  if (id === me.id) return;
  const active = str(fd, "active") === "1";
  getDb().update(schema.users).set({ active }).where(eq(schema.users.id, id)).run();
  if (!active) destroyAllSessionsOf(id);
  revalidatePath("/admin/usuarios");
}

/** Right to erasure on request: deletes a pilgrim and all their history. */
export async function deleteUserAction(fd: FormData) {
  const me = await requireAdmin();
  const id = Number(fd.get("id"));
  if (!id || id === me.id) return;
  const u = getDb().select().from(schema.users).where(eq(schema.users.id, id)).get();
  if (!u || u.role === "admin") return;
  deleteUserAndHistory(id);
  revalidatePath("/admin/usuarios");
}

export async function unlockUserAction(fd: FormData) {
  await requireAdmin();
  getDb().update(schema.users).set({ failedAttempts: 0, lockedUntil: null }).where(eq(schema.users.id, Number(fd.get("id")))).run();
  revalidatePath("/admin/usuarios");
}

/* ------------------------------ site texts ---------------------------- */

export async function updateSiteTextsAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  for (const k of SITE_TEXT_KEYS)
    for (const l of locales) {
      const v = fd.get(`${k}.${l}`);
      if (v != null) setSiteText(k as SiteTextKey, l, String(v).trim());
    }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateSettingsAction(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  for (const k of SETTING_KEYS) {
    const v = num(fd, k);
    if (Number.isFinite(v) && v > 0) setSetting(k as SettingKey, v);
  }
  return { ok: true };
}
