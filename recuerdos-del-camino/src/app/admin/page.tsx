import { getLocale, getTranslations } from "next-intl/server";
import { getMetrics } from "@/lib/admin/metrics";
import { getAlbum } from "@/lib/data/catalog";
import { requireAdmin } from "@/lib/auth/session";
import type { Locale } from "@/i18n/config";
import { Icon } from "@/components/Icon";

export default async function AdminDashboard() {
  const admin = await requireAdmin();
  const t = await getTranslations("admin");
  const locale = (await getLocale()) as Locale;
  const m = getMetrics();
  const { memories } = getAlbum(admin.id, locale);
  const maxCollect = Math.max(1, ...m.byMemory.map((b) => b.c));
  const maxRejected = Math.max(1, ...m.rejected.map((r) => r.c));
  const stats = [
    [t("dashboard.activeUsers7"), m.active7],
    [t("dashboard.activeUsers30"), m.active30],
    [t("dashboard.totalUsers"), m.totalUsers],
    [t("dashboard.totalCollects"), m.totalCollects],
  ] as const;
  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, v]) => (
          <li key={label} className="rounded-2xl bg-white p-4 shadow-[var(--shadow-soft)]">
            <p className="text-xs font-bold text-navy-500">{label}</p>
            <p className="mt-1 font-display text-3xl font-extrabold">{v}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs font-semibold text-navy-500">{t("dashboard.demoExcluded")}</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-lg font-extrabold">{t("dashboard.collectsByMilestone")}</h2>
          <ul className="mt-4 space-y-2.5">
            {memories.map((mem) => {
              const c = m.byMemory.find((b) => b.memoryId === mem.id)?.c ?? 0;
              return (
                <li key={mem.id} className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="truncate font-semibold">
                    {String(mem.number).padStart(2, "0")} · {mem.title}
                  </span>
                  <span className="h-3 overflow-hidden rounded-full bg-navy-50">
                    <span className="block h-full rounded-full bg-sun" style={{ width: `${(c / maxCollect) * 100}%` }} />
                  </span>
                  <span className="text-right font-bold tabular-nums">{c}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-lg font-extrabold">{t("dashboard.rejectedByReason")}</h2>
          {m.rejected.length === 0 ? (
            <p className="mt-4 text-sm text-navy-500">{t("dashboard.noData")}</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {m.rejected.map((r) => (
                <li key={r.result} className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="truncate font-semibold">{t.has(`reason.${r.result}`) ? t(`reason.${r.result}`) : r.result}</span>
                  <span className="h-3 overflow-hidden rounded-full bg-navy-50">
                    <span className="block h-full rounded-full bg-navy-500" style={{ width: `${(r.c / maxRejected) * 100}%` }} />
                  </span>
                  <span className="text-right font-bold tabular-nums">{r.c}</span>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-8 font-display font-extrabold">{t("dashboard.export")}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["collects", "attempts", "users"] as const).map((k) => (
              <a key={k} href={`/admin/export/${k}`} className="inline-flex items-center gap-1.5 rounded-full border border-navy-100 px-4 py-2 text-sm font-bold hover:bg-navy-50" data-testid={`export-${k}`}>
                <Icon name="download" size={16} />
                {t(k === "collects" ? "dashboard.exportCollects" : k === "attempts" ? "dashboard.exportAttempts" : "dashboard.exportUsers")}
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
