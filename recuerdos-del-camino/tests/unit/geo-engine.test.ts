import { describe, expect, it } from "vitest";
import {
  evaluateCollect,
  haversineM,
  offsetM,
  shouldUnlockBonus,
  travelSpeedKmh,
  type MilestoneRule,
  type UserState,
} from "@/lib/geo/engine";

const NOW = Date.parse("2027-05-14T10:00:00Z");
const PORTOMARIN = { lat: 42.8075, lon: -7.6158 };

const milestone = (over: Partial<MilestoneRule> = {}): MilestoneRule => ({
  id: 1,
  memoryId: 10,
  lat: PORTOMARIN.lat,
  lon: PORTOMARIN.lon,
  radiusM: 400,
  status: "active",
  repeatRule: "once",
  requiredCount: 0,
  points: [],
  ...over,
});

const user = (over: Partial<UserState> = {}): UserState => ({
  previousCollectsOfMemory: [],
  locationMemoriesOwned: 0,
  attemptsLastMinute: 0,
  lastCollect: null,
  ...over,
});

const at = (northM: number, accuracy = 10, eastM = 0) => ({ ...offsetM(PORTOMARIN, northM, eastM), accuracy, timestamp: NOW });

describe("haversine", () => {
  it("returns 0 for the same point", () => {
    expect(haversineM(PORTOMARIN, PORTOMARIN)).toBe(0);
  });
  it("matches known distance Sarria → Santiago (Obradoiro) ≈ 94 km in straight line", () => {
    const d = haversineM({ lat: 42.7808, lon: -7.4142 }, { lat: 42.8806, lon: -8.5446 });
    expect(d / 1000).toBeGreaterThan(92);
    expect(d / 1000).toBeLessThan(95);
  });
  it("offsetM moves the expected distance", () => {
    expect(haversineM(PORTOMARIN, offsetM(PORTOMARIN, 300, 0))).toBeCloseTo(300, 0);
    expect(haversineM(PORTOMARIN, offsetM(PORTOMARIN, 0, 250))).toBeCloseTo(250, 0);
  });
});

describe("radius", () => {
  it("accepts a reading inside the radius", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(100)], user: user(), now: NOW });
    expect(r.status).toBe("ok");
    if (r.status === "ok") expect(r.accuracyBand).toBe("good");
  });
  it("rejects a reading outside the radius and reports the distance", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(2300)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "rejected", reason: "out_of_range" });
    if (r.status === "rejected") expect(r.distanceM! / 1000).toBeCloseTo(2.3, 1);
  });
  it("accepts exactly on the boundary and rejects one metre beyond", () => {
    const inside = evaluateCollect({ milestone: milestone(), readings: [at(399.5)], user: user(), now: NOW });
    const outside = evaluateCollect({ milestone: milestone(), readings: [at(401)], user: user(), now: NOW });
    expect(inside.status).toBe("ok");
    expect(outside).toMatchObject({ status: "rejected", reason: "out_of_range" });
  });
  it("respects smaller radii for monuments", () => {
    const m = milestone({ radiusM: 150 });
    expect(evaluateCollect({ milestone: m, readings: [at(140)], user: user(), now: NOW }).status).toBe("ok");
    expect(evaluateCollect({ milestone: m, readings: [at(160)], user: user(), now: NOW })).toMatchObject({
      reason: "out_of_range",
    });
  });
});

describe("accuracy", () => {
  it("accepts accuracy ≤ 50 m with a single reading", () => {
    expect(evaluateCollect({ milestone: milestone(), readings: [at(0, 50)], user: user(), now: NOW }).status).toBe("ok");
  });
  it("asks for a second reading when accuracy is between 50 and 100 m", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0, 75)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "need_second_reading", accuracyM: 75 });
  });
  it("validates with the best of two readings", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0, 90), at(10, 30)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "ok", accuracyBand: "good" });
  });
  it("accepts a fair second reading (50–100 m) as 'fair'", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0, 90), at(0, 70)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "ok", accuracyBand: "fair" });
  });
  it("uses the location of the best reading, not the first one", () => {
    // first reading is inside but imprecise; the precise one is far away
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0, 95), at(3000, 20)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "rejected", reason: "out_of_range" });
  });
  it("rejects accuracy worse than 100 m", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0, 140)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "rejected", reason: "poor_accuracy" });
  });
  it("honours configurable thresholds", () => {
    const r = evaluateCollect({
      milestone: milestone(),
      readings: [at(0, 40)],
      user: user(),
      now: NOW,
      config: { accuracyGoodM: 30, accuracyMaxM: 60 },
    });
    expect(r.status).toBe("need_second_reading");
  });
  it("rejects malformed readings", () => {
    const r = evaluateCollect({
      milestone: milestone(),
      // @ts-expect-error deliberately invalid payload
      readings: [{ lat: "x", lon: 1, accuracy: 5 }, { lat: 200, lon: 0, accuracy: 5 }],
      user: user(),
      now: NOW,
    });
    expect(r).toMatchObject({ status: "rejected", reason: "invalid_reading" });
  });
});

describe("milestone state", () => {
  it("rejects an inactive milestone", () => {
    const r = evaluateCollect({ milestone: milestone({ status: "inactive" }), readings: [at(0)], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "rejected", reason: "inactive" });
  });
  it("rejects an archived milestone", () => {
    const r = evaluateCollect({ milestone: milestone({ status: "archived" }), readings: [at(0)], user: user(), now: NOW });
    expect(r).toMatchObject({ reason: "inactive" });
  });
  it("rejects before the activation date", () => {
    const r = evaluateCollect({ milestone: milestone({ activeFrom: NOW + 1000 }), readings: [at(0)], user: user(), now: NOW });
    expect(r).toMatchObject({ reason: "not_yet_active" });
  });
  it("rejects after the expiry date", () => {
    const r = evaluateCollect({ milestone: milestone({ activeUntil: NOW - 1000 }), readings: [at(0)], user: user(), now: NOW });
    expect(r).toMatchObject({ reason: "expired" });
  });
  it("accepts inside the activation window", () => {
    const r = evaluateCollect({
      milestone: milestone({ activeFrom: NOW - 1000, activeUntil: NOW + 1000 }),
      readings: [at(0)],
      user: user(),
      now: NOW,
    });
    expect(r.status).toBe("ok");
  });
  it("enforces additional requirements (own N memories)", () => {
    const m = milestone({ requiredCount: 3 });
    expect(evaluateCollect({ milestone: m, readings: [at(0)], user: user({ locationMemoriesOwned: 2 }), now: NOW })).toMatchObject({
      reason: "requirements",
      requiredCount: 3,
    });
    expect(evaluateCollect({ milestone: m, readings: [at(0)], user: user({ locationMemoriesOwned: 3 }), now: NOW }).status).toBe("ok");
  });
});

describe("repetition", () => {
  it("rejects a second collect with the 'once' rule", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0)], user: user({ previousCollectsOfMemory: [NOW - 5e6] }), now: NOW });
    expect(r).toMatchObject({ reason: "already_collected" });
  });
  it("allows one collect per day with the 'daily' rule", () => {
    const m = milestone({ repeatRule: "daily" });
    const sameDay = evaluateCollect({ milestone: m, readings: [at(0)], user: user({ previousCollectsOfMemory: [NOW - 3_600_000] }), now: NOW });
    const yesterday = evaluateCollect({ milestone: m, readings: [at(0)], user: user({ previousCollectsOfMemory: [NOW - 86_400_000] }), now: NOW });
    expect(sameDay).toMatchObject({ reason: "already_collected_today" });
    expect(yesterday.status).toBe("ok");
  });
  it("always allows with the 'unlimited' rule", () => {
    const r = evaluateCollect({
      milestone: milestone({ repeatRule: "unlimited" }),
      readings: [at(0)],
      user: user({ previousCollectsOfMemory: [NOW - 1000] }),
      now: NOW,
    });
    expect(r.status).toBe("ok");
  });
});

describe("anti-fraud", () => {
  const sarria = { lat: 42.7808, lon: -7.4142, radiusM: 400 };
  it("rate-limits attempts per minute", () => {
    const r = evaluateCollect({ milestone: milestone(), readings: [at(0)], user: user({ attemptsLastMinute: 6 }), now: NOW });
    expect(r).toMatchObject({ reason: "rate_limited" });
  });
  it("rejects impossible travel (Sarria → Portomarín in 20 minutes)", () => {
    const r = evaluateCollect({
      milestone: milestone(),
      readings: [at(0)],
      user: user({ lastCollect: { milestone: sarria, at: NOW - 20 * 60_000 } }),
      now: NOW,
    });
    expect(r).toMatchObject({ reason: "impossible_travel" });
  });
  it("accepts a walking pace (Sarria → Portomarín in 5 hours)", () => {
    const r = evaluateCollect({
      milestone: milestone(),
      readings: [at(0)],
      user: user({ lastCollect: { milestone: sarria, at: NOW - 5 * 3_600_000 } }),
      now: NOW,
    });
    expect(r.status).toBe("ok");
  });
  it("does not flag two milestones in the same town collected seconds apart", () => {
    const church = { ...offsetM(PORTOMARIN, 120, 0), radiusM: 200 };
    expect(travelSpeedKmh({ milestone: church, at: NOW - 10_000 }, { ...PORTOMARIN, radiusM: 200 }, NOW)).toBe(0);
  });
  it("skips the impossible-travel check in demo mode", () => {
    const r = evaluateCollect({
      milestone: milestone(),
      readings: [at(0)],
      user: user({ lastCollect: { milestone: sarria, at: NOW - 60_000 } }),
      now: NOW,
      demo: true,
    });
    expect(r.status).toBe("ok");
  });
});

describe("alternative points", () => {
  const alt = offsetM(PORTOMARIN, 0, 2000);
  const m = milestone({ radiusM: 200, points: [{ ...alt, radiusM: 150, label: "Old bridge viewpoint" }] });
  it("accepts a reading at an alternative point", () => {
    const r = evaluateCollect({ milestone: m, readings: [{ ...offsetM(alt, 100, 0), accuracy: 10 }], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "ok", pointIndex: 0 });
  });
  it("uses the alternative point's own radius", () => {
    const r = evaluateCollect({ milestone: m, readings: [{ ...offsetM(alt, 180, 0), accuracy: 10 }], user: user(), now: NOW });
    expect(r).toMatchObject({ status: "rejected", reason: "out_of_range" });
    if (r.status === "rejected") expect(r.distanceM!).toBeCloseTo(180, 0);
  });
  it("still accepts the main point", () => {
    expect(evaluateCollect({ milestone: m, readings: [at(50)], user: user(), now: NOW })).toMatchObject({ status: "ok", pointIndex: -1 });
  });
  it("reports the distance to the nearest point", () => {
    const r = evaluateCollect({ milestone: m, readings: [{ ...offsetM(alt, 0, 1000), accuracy: 10 }], user: user(), now: NOW });
    if (r.status === "rejected") expect(r.distanceM!).toBeCloseTo(1000, -1);
  });
});

describe("golden shell", () => {
  it("unlocks at 5 location memories", () => {
    expect(shouldUnlockBonus(4, 5, false)).toBe(false);
    expect(shouldUnlockBonus(5, 5, false)).toBe(true);
    expect(shouldUnlockBonus(9, 5, false)).toBe(true);
  });
  it("never unlocks twice", () => {
    expect(shouldUnlockBonus(6, 5, true)).toBe(false);
  });
});
