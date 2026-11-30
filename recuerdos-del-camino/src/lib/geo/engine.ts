/**
 * Geolocation validation engine.
 *
 * Pure functions only: no database, no clock, no I/O. The API route loads
 * the data, calls `evaluateCollect` and persists the outcome. Coordinates
 * received from the browser are used here for validation and then dropped
 * by the caller; nothing in this module keeps them.
 */

export type LatLon = { lat: number; lon: number };

export type Reading = LatLon & {
  /** Reported accuracy radius in metres (GeolocationCoordinates.accuracy). */
  accuracy: number;
  /** Client timestamp (ms). Informative only; the server clock is authoritative. */
  timestamp?: number;
};

export type MilestonePoint = LatLon & { radiusM?: number | null; label?: string };

export type MilestoneRule = LatLon & {
  id: number;
  memoryId: number;
  radiusM: number;
  status: "active" | "inactive" | "archived";
  activeFrom?: number | null;
  activeUntil?: number | null;
  repeatRule: "once" | "daily" | "unlimited";
  /** The user must already own this many location memories. 0 = no requirement. */
  requiredCount: number;
  /** Alternative valid points for the same memory. */
  points?: MilestonePoint[];
};

export type PreviousCollect = {
  /** Coordinates of the milestone (never the user) where it was collected. */
  milestone: LatLon & { radiusM: number };
  at: number;
};

export type UserState = {
  /** Timestamps of previous collects of THIS milestone's memory by the user. */
  previousCollectsOfMemory: number[];
  /** Number of distinct location memories already owned. */
  locationMemoriesOwned: number;
  /** Attempts registered in the last 60 seconds (before this one). */
  attemptsLastMinute: number;
  /** Most recent real (non-demo) location collect, for the impossible-travel check. */
  lastCollect?: PreviousCollect | null;
};

export type EngineConfig = {
  /** Accuracy accepted with a single reading. */
  accuracyGoodM: number;
  /** Above this a reading is never accepted. Between good and max a 2nd reading is required. */
  accuracyMaxM: number;
  /** Maximum plausible speed between two collects. */
  maxSpeedKmh: number;
  /** Attempts allowed per user per minute. */
  maxAttemptsPerMinute: number;
  /** Time zone that defines a "day" for the daily repeat rule. */
  timeZone: string;
};

export const DEFAULT_CONFIG: EngineConfig = {
  accuracyGoodM: 50,
  accuracyMaxM: 100,
  maxSpeedKmh: 30,
  maxAttemptsPerMinute: 6,
  timeZone: "Europe/Madrid",
};

export type RejectReason =
  | "rate_limited"
  | "inactive"
  | "not_yet_active"
  | "expired"
  | "requirements"
  | "already_collected"
  | "already_collected_today"
  | "invalid_reading"
  | "poor_accuracy"
  | "out_of_range"
  | "impossible_travel";

export type EvaluateResult =
  | {
      status: "ok";
      accuracyBand: "good" | "fair";
      distanceM: number;
      pointIndex: number; // -1 = main point, >=0 = alternative point
    }
  | { status: "need_second_reading"; accuracyM: number }
  | {
      status: "rejected";
      reason: RejectReason;
      /** Distance to the nearest valid point (out_of_range only). Not persisted. */
      distanceM?: number;
      accuracyM?: number;
      requiredCount?: number;
    };

const EARTH_RADIUS_M = 6371008.8;
const toRad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in metres (Haversine formula). */
export function haversineM(a: LatLon, b: LatLon): number {
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isValidReading(r: unknown): r is Reading {
  if (!r || typeof r !== "object") return false;
  const x = r as Record<string, unknown>;
  return (
    typeof x.lat === "number" &&
    typeof x.lon === "number" &&
    typeof x.accuracy === "number" &&
    Number.isFinite(x.lat) &&
    Number.isFinite(x.lon) &&
    Number.isFinite(x.accuracy) &&
    x.lat >= -90 &&
    x.lat <= 90 &&
    x.lon >= -180 &&
    x.lon <= 180 &&
    x.accuracy > 0
  );
}

/** Picks the reading with the best (smallest) accuracy radius. */
export function bestReading(readings: Reading[]): Reading | null {
  let best: Reading | null = null;
  for (const r of readings) if (!best || r.accuracy < best.accuracy) best = r;
  return best;
}

/** All valid points of a milestone (main point first). */
export function milestonePoints(m: MilestoneRule): { lat: number; lon: number; radiusM: number }[] {
  const pts = [{ lat: m.lat, lon: m.lon, radiusM: m.radiusM }];
  for (const p of m.points ?? []) pts.push({ lat: p.lat, lon: p.lon, radiusM: p.radiusM ?? m.radiusM });
  return pts;
}

/** Distance to the nearest point and whether any point contains the reading. */
export function matchPoints(m: MilestoneRule, pos: LatLon): { inside: boolean; distanceM: number; pointIndex: number } {
  const pts = milestonePoints(m);
  let nearest = Infinity;
  let nearestIdx = -1;
  for (let i = 0; i < pts.length; i++) {
    const d = haversineM(pos, pts[i]);
    if (d <= pts[i].radiusM) return { inside: true, distanceM: d, pointIndex: i - 1 };
    if (d < nearest) {
      nearest = d;
      nearestIdx = i - 1;
    }
  }
  return { inside: false, distanceM: nearest, pointIndex: nearestIdx };
}

/**
 * Speed between two collects, in km/h. The user may have been anywhere inside
 * each milestone radius, so both radii are subtracted (benefit of the doubt).
 */
export function travelSpeedKmh(prev: PreviousCollect, current: LatLon & { radiusM: number }, now: number): number {
  const d = Math.max(0, haversineM(prev.milestone, current) - prev.milestone.radiusM - current.radiusM);
  if (d === 0) return 0;
  const hours = (now - prev.at) / 3_600_000;
  if (hours <= 0) return Infinity;
  return d / 1000 / hours;
}

export function dayKey(ts: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(ts),
  );
}

export type EvaluateInput = {
  milestone: MilestoneRule;
  readings: Reading[];
  user: UserState;
  now: number;
  /** Demo collects skip the impossible-travel check (the presenter jumps around). */
  demo?: boolean;
  config?: Partial<EngineConfig>;
};

/**
 * Decides whether a collect attempt is valid. Order matters: cheap and
 * anti-abuse checks first, location last.
 */
export function evaluateCollect(input: EvaluateInput): EvaluateResult {
  const cfg = { ...DEFAULT_CONFIG, ...input.config };
  const { milestone: m, user, now } = input;

  if (user.attemptsLastMinute >= cfg.maxAttemptsPerMinute) return { status: "rejected", reason: "rate_limited" };

  if (m.status !== "active") return { status: "rejected", reason: "inactive" };
  if (m.activeFrom != null && now < m.activeFrom) return { status: "rejected", reason: "not_yet_active" };
  if (m.activeUntil != null && now > m.activeUntil) return { status: "rejected", reason: "expired" };

  if (m.requiredCount > 0 && user.locationMemoriesOwned < m.requiredCount)
    return { status: "rejected", reason: "requirements", requiredCount: m.requiredCount };

  if (user.previousCollectsOfMemory.length > 0) {
    if (m.repeatRule === "once") return { status: "rejected", reason: "already_collected" };
    if (m.repeatRule === "daily") {
      const today = dayKey(now, cfg.timeZone);
      if (user.previousCollectsOfMemory.some((t) => dayKey(t, cfg.timeZone) === today))
        return { status: "rejected", reason: "already_collected_today" };
    }
  }

  const readings = input.readings.filter(isValidReading);
  if (readings.length === 0) return { status: "rejected", reason: "invalid_reading" };
  const best = bestReading(readings)!;

  if (best.accuracy > cfg.accuracyMaxM) return { status: "rejected", reason: "poor_accuracy", accuracyM: best.accuracy };
  let band: "good" | "fair" = "good";
  if (best.accuracy > cfg.accuracyGoodM) {
    if (readings.length < 2) return { status: "need_second_reading", accuracyM: best.accuracy };
    band = "fair";
  }

  const match = matchPoints(m, best);
  if (!match.inside) return { status: "rejected", reason: "out_of_range", distanceM: match.distanceM };

  if (!input.demo && user.lastCollect) {
    const speed = travelSpeedKmh(user.lastCollect, { lat: m.lat, lon: m.lon, radiusM: m.radiusM }, now);
    if (speed > cfg.maxSpeedKmh) return { status: "rejected", reason: "impossible_travel" };
  }

  return { status: "ok", accuracyBand: band, distanceM: match.distanceM, pointIndex: match.pointIndex };
}

/** The bonus memory unlocks automatically once the threshold of location memories is reached. */
export function shouldUnlockBonus(locationMemoriesOwned: number, threshold: number, alreadyOwned: boolean): boolean {
  return !alreadyOwned && threshold > 0 && locationMemoriesOwned >= threshold;
}

/** Offsets a point by metres north/east (used by tests and the demo simulator). */
export function offsetM(p: LatLon, northM: number, eastM: number): LatLon {
  const dLat = northM / 111_320;
  const dLon = eastM / (111_320 * Math.cos(toRad(p.lat)));
  return { lat: p.lat + dLat, lon: p.lon + dLon };
}
