/**
 * Collection engine: progress, rewards and journey summary.
 * Pure functions — fed by the database layer, easy to test.
 */

export type Category = "heritage" | "symbols" | "history";
export const CATEGORIES: Category[] = ["heritage", "symbols", "history"];

export type CatalogItem = {
  id: number;
  slug: string;
  number: number;
  category: Category;
  localityId: number;
  stage: number; // locality stage 1..7
  isMain: boolean;
  isBonus: boolean;
  /** true when the memory can currently be collected (milestone active & in dates). */
  available: boolean;
};

export type Owned = { memoryId: number; collectedAt: number };

export type BadgeKey = "golden_shell" | "cat_heritage" | "cat_symbols" | "cat_history" | "complete_pilgrim";

export type Badge = { key: BadgeKey; earned: boolean; earnedAt: number | null; progress: [number, number] };

export type Progress = {
  total: number;
  owned: number;
  percent: number;
  stagesTotal: number;
  stagesDone: number;
  stagesPercent: number;
  byCategory: Record<Category, { total: number; owned: number }>;
  badges: Badge[];
  nextSuggested: CatalogItem | null;
  journey: {
    startedAt: number | null;
    arrivedAt: number | null;
    days: number | null;
    arrived: boolean;
    collectionComplete: boolean;
  };
  firstCollectedAt: Map<number, number>;
};

const DAY_MS = 86_400_000;

function calendarDays(a: number, b: number, timeZone = "Europe/Madrid"): number {
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const da = Date.parse(fmt.format(new Date(a)));
  const db = Date.parse(fmt.format(new Date(b)));
  return Math.round((db - da) / DAY_MS) + 1;
}

export function computeProgress(catalog: CatalogItem[], owned: Owned[]): Progress {
  const first = new Map<number, number>();
  for (const o of owned) {
    const prev = first.get(o.memoryId);
    if (prev == null || o.collectedAt < prev) first.set(o.memoryId, o.collectedAt);
  }
  const has = (id: number) => first.has(id);
  const items = [...catalog].sort((a, b) => a.number - b.number);

  const total = items.length;
  const ownedCount = items.filter((i) => has(i.id)).length;

  const stages = new Map<number, CatalogItem>();
  for (const i of items) if (i.isMain && !i.isBonus) stages.set(i.stage, i);
  const stagesTotal = stages.size;
  const stagesDone = [...stages.values()].filter((i) => has(i.id)).length;

  const byCategory = Object.fromEntries(
    CATEGORIES.map((c) => {
      const inCat = items.filter((i) => i.category === c);
      return [c, { total: inCat.length, owned: inCat.filter((i) => has(i.id)).length }];
    }),
  ) as Progress["byCategory"];

  // earnedAt = moment the last required piece was collected
  const completedAt = (subset: CatalogItem[]): number | null => {
    if (subset.length === 0 || !subset.every((i) => has(i.id))) return null;
    return Math.max(...subset.map((i) => first.get(i.id)!));
  };

  const bonus = items.find((i) => i.isBonus);
  const badges: Badge[] = [
    {
      key: "golden_shell",
      earned: bonus ? has(bonus.id) : false,
      earnedAt: bonus ? (first.get(bonus.id) ?? null) : null,
      progress: [Math.min(items.filter((i) => !i.isBonus && has(i.id)).length, 5), 5],
    },
    ...CATEGORIES.map((c) => {
      const subset = items.filter((i) => i.category === c);
      const at = completedAt(subset);
      return {
        key: `cat_${c}` as BadgeKey,
        earned: at != null,
        earnedAt: at,
        progress: [byCategory[c].owned, byCategory[c].total] as [number, number],
      };
    }),
    {
      key: "complete_pilgrim",
      earned: completedAt(items) != null,
      earnedAt: completedAt(items),
      progress: [ownedCount, total],
    },
  ];

  // Next suggestion: first available, not owned, location memory after the furthest owned one.
  const locationItems = items.filter((i) => !i.isBonus);
  const furthest = Math.max(0, ...locationItems.filter((i) => has(i.id)).map((i) => i.number));
  const pending = locationItems.filter((i) => !has(i.id) && i.available);
  const nextSuggested = pending.find((i) => i.number > furthest) ?? pending[0] ?? null;

  const santiago = items.find((i) => i.isMain && !i.isBonus && i.stage === Math.max(...items.map((x) => x.stage)));
  const times = [...first.values()];
  const startedAt = times.length ? Math.min(...times) : null;
  const arrivedAt = santiago ? (first.get(santiago.id) ?? null) : null;

  return {
    total,
    owned: ownedCount,
    percent: total ? Math.round((ownedCount / total) * 100) : 0,
    stagesTotal,
    stagesDone,
    stagesPercent: stagesTotal ? Math.round((stagesDone / stagesTotal) * 100) : 0,
    byCategory,
    badges,
    nextSuggested,
    journey: {
      startedAt,
      arrivedAt,
      days: startedAt != null && arrivedAt != null ? calendarDays(startedAt, arrivedAt) : null,
      arrived: arrivedAt != null,
      collectionComplete: total > 0 && ownedCount === total,
    },
    firstCollectedAt: first,
  };
}
