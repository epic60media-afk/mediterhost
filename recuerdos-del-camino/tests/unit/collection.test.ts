import { describe, expect, it } from "vitest";
import { computeProgress, type CatalogItem } from "@/lib/collection/progress";

const DAY = 86_400_000;
const T0 = Date.parse("2027-05-10T09:00:00Z");

// 7 main memories (one per stage) + 2 secondary + 1 bonus
const catalog: CatalogItem[] = [
  ...Array.from({ length: 7 }, (_, i) => ({
    id: i + 1,
    slug: `main-${i + 1}`,
    number: i * 1 + 1,
    category: (["symbols", "heritage", "symbols", "history", "symbols", "history", "heritage"] as const)[i],
    localityId: i + 1,
    stage: i + 1,
    isMain: true,
    isBonus: false,
    available: true,
  })),
  { id: 8, slug: "sec-1", number: 8, category: "heritage", localityId: 2, stage: 2, isMain: false, isBonus: false, available: true },
  { id: 9, slug: "sec-2", number: 9, category: "history", localityId: 4, stage: 4, isMain: false, isBonus: false, available: false },
  { id: 10, slug: "bonus", number: 10, category: "symbols", localityId: 5, stage: 5, isMain: false, isBonus: true, available: true },
];

describe("collection progress", () => {
  it("starts empty and suggests the first memory", () => {
    const p = computeProgress(catalog, []);
    expect(p.owned).toBe(0);
    expect(p.percent).toBe(0);
    expect(p.stagesDone).toBe(0);
    expect(p.nextSuggested?.slug).toBe("main-1");
    expect(p.journey.arrived).toBe(false);
  });

  it("computes stages 4/7 → 57 %", () => {
    const p = computeProgress(catalog, [1, 2, 3, 4].map((id) => ({ memoryId: id, collectedAt: T0 + id * DAY })));
    expect(p.stagesDone).toBe(4);
    expect(p.stagesTotal).toBe(7);
    expect(p.stagesPercent).toBe(57);
    expect(p.owned).toBe(4);
    expect(p.percent).toBe(40);
  });

  it("suggests the next available memory after the furthest one collected and skips unavailable ones", () => {
    const p = computeProgress(catalog, [1, 2, 3, 4, 5, 6, 7].map((id) => ({ memoryId: id, collectedAt: T0 })));
    expect(p.nextSuggested?.slug).toBe("sec-1"); // sec-2 is unavailable, bonus is never suggested
  });

  it("counts per category and awards category badges", () => {
    const p = computeProgress(catalog, [2, 7, 8].map((id) => ({ memoryId: id, collectedAt: T0 + id })));
    expect(p.byCategory.heritage).toEqual({ total: 3, owned: 3 });
    const heritage = p.badges.find((b) => b.key === "cat_heritage")!;
    expect(heritage.earned).toBe(true);
    expect(heritage.earnedAt).toBe(T0 + 8);
    expect(p.badges.find((b) => b.key === "cat_history")!.earned).toBe(false);
  });

  it("golden shell badge follows the bonus memory and tracks 5-milestone progress", () => {
    const four = computeProgress(catalog, [1, 2, 3, 4].map((id) => ({ memoryId: id, collectedAt: T0 })));
    expect(four.badges.find((b) => b.key === "golden_shell")).toMatchObject({ earned: false, progress: [4, 5] });
    const withBonus = computeProgress(catalog, [1, 2, 3, 4, 5, 10].map((id) => ({ memoryId: id, collectedAt: T0 })));
    expect(withBonus.badges.find((b) => b.key === "golden_shell")).toMatchObject({ earned: true, progress: [5, 5] });
  });

  it("builds the journey summary on arrival in Santiago", () => {
    const owned = [1, 2, 3, 4, 5, 6, 7].map((id) => ({ memoryId: id, collectedAt: T0 + (id - 1) * DAY }));
    const p = computeProgress(catalog, owned);
    expect(p.journey.arrived).toBe(true);
    expect(p.journey.startedAt).toBe(T0);
    expect(p.journey.arrivedAt).toBe(T0 + 6 * DAY);
    expect(p.journey.days).toBe(7);
    expect(p.journey.collectionComplete).toBe(false);
  });

  it("marks the collection complete and awards 'complete pilgrim'", () => {
    const p = computeProgress(catalog, catalog.map((c) => ({ memoryId: c.id, collectedAt: T0 })));
    expect(p.percent).toBe(100);
    expect(p.journey.collectionComplete).toBe(true);
    expect(p.badges.find((b) => b.key === "complete_pilgrim")!.earned).toBe(true);
  });

  it("uses the first collect date when a memory was collected several times", () => {
    const p = computeProgress(catalog, [
      { memoryId: 1, collectedAt: T0 + DAY },
      { memoryId: 1, collectedAt: T0 },
    ]);
    expect(p.firstCollectedAt.get(1)).toBe(T0);
    expect(p.owned).toBe(1);
  });
});
