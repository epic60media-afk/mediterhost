"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Reading = { lat: number; lon: number; accuracy: number; timestamp: number };
export type GeoErrorCode = "permission_denied" | "timeout" | "position_unavailable" | "unsupported";
export class GeoError extends Error {
  constructor(public code: GeoErrorCode) {
    super(code);
  }
}

export type DemoTarget = { slug: string; title: string; place: string; lat: number; lon: number };
export type Simulation = "off" | "off_route" | "poor_signal" | "fair_signal" | `memory:${string}`;

type Ctx = {
  /** Approximate position (rounded) known in this browser session, or null. */
  position: { lat: number; lon: number } | null;
  /** Reads the position: real GPS, or the simulated one in demo mode. */
  read: (target?: { lat: number; lon: number }, attempt?: number) => Promise<Reading>;
  demoAllowed: boolean;
  demoTargets: DemoTarget[];
  simulation: Simulation;
  setSimulation: (s: Simulation) => void;
  isDemoActive: boolean;
};

const GeoContext = createContext<Ctx | null>(null);
const POS_KEY = "rdc_pos";
const SIM_KEY = "rdc_demo_sim";
const OFF_ROUTE = { lat: 43.0097, lon: -7.556 }; // a town far from the Camino stretch

function safeGet(storage: "local" | "session", key: string): string | null {
  try {
    return (storage === "local" ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}
function safeSet(storage: "local" | "session", key: string, value: string | null) {
  try {
    const s = storage === "local" ? localStorage : sessionStorage;
    if (value == null) s.removeItem(key);
    else s.setItem(key, value);
  } catch {
    /* storage unavailable: ignore */
  }
}

/** Rounded to ~100 m: enough for "approximate position" and kept only in this tab. */
const round = (n: number) => Math.round(n * 1000) / 1000;

function jitter(p: { lat: number; lon: number }, maxM: number) {
  const r = Math.random() * maxM;
  const a = Math.random() * Math.PI * 2;
  return { lat: p.lat + (r * Math.cos(a)) / 111_320, lon: p.lon + (r * Math.sin(a)) / (111_320 * Math.cos((p.lat * Math.PI) / 180)) };
}

export function GeoProvider({ children, demoAllowed, demoTargets }: { children: React.ReactNode; demoAllowed: boolean; demoTargets: DemoTarget[] }) {
  const [position, setPosition] = useState<{ lat: number; lon: number } | null>(null);
  const [simulation, setSim] = useState<Simulation>("off");

  useEffect(() => {
    const p = safeGet("session", POS_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from this tab's storage
    if (p) try { setPosition(JSON.parse(p)); } catch { /* ignore */ }
    if (demoAllowed) {
      const s = safeGet("local", SIM_KEY) as Simulation | null;
      if (s) setSim(s);
    } else {
      safeSet("local", SIM_KEY, null);
    }
  }, [demoAllowed]);

  const remember = useCallback((r: { lat: number; lon: number }) => {
    const p = { lat: round(r.lat), lon: round(r.lon) };
    setPosition(p);
    safeSet("session", POS_KEY, JSON.stringify(p));
  }, []);

  const setSimulation = useCallback(
    (s: Simulation) => {
      setSim(s);
      safeSet("local", SIM_KEY, s === "off" ? null : s);
      if (s === "off") {
        setPosition(null);
        safeSet("session", POS_KEY, null);
      }
    },
    [],
  );

  const isDemoActive = demoAllowed && simulation !== "off";

  const read = useCallback(
    async (target?: { lat: number; lon: number }, attempt = 1): Promise<Reading> => {
      if (isDemoActive) {
        await new Promise((r) => setTimeout(r, 700));
        let base: { lat: number; lon: number } | undefined;
        let accuracy = 8 + Math.random() * 10;
        if (simulation === "off_route") base = OFF_ROUTE;
        else if (simulation === "poor_signal") {
          base = target ?? demoTargets[0];
          accuracy = 160 + Math.random() * 60;
        } else if (simulation === "fair_signal") {
          base = target ?? demoTargets[0];
          accuracy = attempt === 1 ? 72 : 24;
        } else if (simulation.startsWith("memory:")) {
          const t = demoTargets.find((d) => `memory:${d.slug}` === simulation);
          base = t ?? target;
        }
        base ??= OFF_ROUTE;
        const p = jitter(base, simulation === "off_route" ? 0 : 25);
        const r = { ...p, accuracy: Math.round(accuracy), timestamp: Date.now() };
        remember(r);
        return r;
      }
      if (typeof navigator === "undefined" || !("geolocation" in navigator)) throw new GeoError("unsupported");
      return new Promise<Reading>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const r = { lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy, timestamp: pos.timestamp };
            remember(r);
            resolve(r);
          },
          (err) => {
            const code: GeoErrorCode =
              err.code === err.PERMISSION_DENIED ? "permission_denied" : err.code === err.TIMEOUT ? "timeout" : "position_unavailable";
            reject(new GeoError(code));
          },
          { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
        );
      });
    },
    [isDemoActive, simulation, demoTargets, remember],
  );

  const value = useMemo<Ctx>(
    () => ({ position, read, demoAllowed, demoTargets, simulation, setSimulation, isDemoActive }),
    [position, read, demoAllowed, demoTargets, simulation, setSimulation, isDemoActive],
  );
  return <GeoContext.Provider value={value}>{children}</GeoContext.Provider>;
}

export function useGeo(): Ctx {
  const c = useContext(GeoContext);
  if (!c) throw new Error("useGeo outside GeoProvider");
  return c;
}

export { distanceM, formatDistance } from "@/lib/geo/format";
