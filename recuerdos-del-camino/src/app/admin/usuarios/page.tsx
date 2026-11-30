import { getFormatter, getTranslations } from "next-intl/server";
import { asc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/session";
import { CreateUserForm, UserRow } from "@/components/admin/UsersAdmin";

function isLocked(lockedUntil: number | null): boolean {
  return !!lockedUntil && lockedUntil > Date.now();
}

export default async function AdminUsers() {
  const me = await requireAdmin();
  const t = await getTranslations("admin.users");
  const format = await getFormatter();
  const db = getDb();
  const users = db.select().from(schema.users).orderBy(asc(schema.users.username)).all();
  const counts = new Map(
    db
      .select({ u: schema.userMemories.userId, c: sql<number>`count(distinct ${schema.userMemories.memoryId})` })
      .from(schema.userMemories)
      .where(eq(schema.userMemories.isDemo, false))
      .groupBy(schema.userMemories.userId)
      .all()
      .map((r) => [r.u, r.c]),
  );
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-extrabold">{t("title")}</h1>
      <CreateUserForm />
      <ul className="space-y-3">
        {users.map((u) => (
          <UserRow
            key={u.id}
            u={{
              id: u.id,
              username: u.username,
              displayName: u.displayName,
              role: u.role,
              canDemo: u.canDemo,
              locale: u.locale,
              active: u.active,
              locked: isLocked(u.lockedUntil),
              lastSeen: u.lastSeenAt ? format.dateTime(new Date(u.lastSeenAt), { dateStyle: "short", timeStyle: "short" }) : t("never"),
              collected: counts.get(u.id) ?? 0,
              self: u.id === me.id,
            }}
          />
        ))}
      </ul>
    </div>
  );
}
