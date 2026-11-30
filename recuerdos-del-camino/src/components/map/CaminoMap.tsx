"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { BOUNDS, MAP_H, MAP_W, RIVERS, ROUTE, STREAMS, inBounds, project, smoothPath } from "@/lib/map/route";
import { distanceM, formatDistance, useGeo } from "@/components/geo/GeoProvider";
import { Icon } from "@/components/Icon";
import { CollectButton } from "@/components/collect/CollectButton";

export type MapMemory = {
  slug: string;
  number: number;
  total: number;
  title: string;
  placeName: string;
  illustration: string;
  localityName: string;
  localitySlug: string;
  isMain: boolean;
  owned: boolean;
  availability: string;
  lat: number;
  lon: number;
  radiusM: number;
};

export type MapLocality = { slug: string; name: string; lat: number; lon: number; stage: number };

type MarkerState = "collected" | "available" | "nearby" | "locked" | "inactive";

function stateOf(m: MapMemory, nextSlug: string | null, pos: { lat: number; lon: number } | null): MarkerState {
  if (m.owned) return "collected";
  if (m.availability !== "available") return "inactive";
  if (pos && distanceM(pos, m) <= Math.max(1500, m.radiusM * 2)) return "nearby";
  if (m.slug === nextSlug) return "available";
  return "locked";
}

// Small deterministic RNG so the scenery is identical on server and client.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function Scenery() {
  const route = useMemo(() => ROUTE.map(project), []);
  const { hills, trees, fields } = useMemo(() => {
    const r = rng(42);
    const nearRoute = (x: number, y: number, d: number) => route.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < d * d);
    const hills = Array.from({ length: 26 }, () => ({ x: r() * MAP_W, y: r() * MAP_H, rx: 50 + r() * 90, ry: 26 + r() * 40, tone: r() }));
    const trees: { x: number; y: number; s: number; tone: number }[] = [];
    let guard = 0;
    while (trees.length < 130 && guard++ < 4000) {
      const cx = r() * MAP_W;
      const cy = r() * MAP_H;
      // forests come in small clumps
      const n = 3 + Math.floor(r() * 5);
      for (let i = 0; i < n; i++) {
        const x = cx + (r() - 0.5) * 46;
        const y = cy + (r() - 0.5) * 46;
        if (x < 14 || x > MAP_W - 14 || y < 14 || y > MAP_H - 14 || nearRoute(x, y, 26)) continue;
        trees.push({ x, y, s: 6 + r() * 5, tone: r() });
      }
    }
    const fields = Array.from({ length: 18 }, () => ({ x: r() * MAP_W, y: r() * MAP_H, w: 30 + r() * 46, h: 18 + r() * 26, rot: (r() - 0.5) * 40, tone: r() }))
      .filter((f) => !nearRoute(f.x + f.w / 2, f.y + f.h / 2, 30));
    return { hills, trees, fields };
  }, [route]);

  const at = (lat: number, lon: number) => project({ lat, lon });
  const bridge = at(42.8072, -7.6185);
  const cathedral = at(42.8805, -8.5457);
  const gozo = at(42.8893, -8.4937);
  const km100 = at(42.7856, -7.5426);
  const horreo = at(42.9, -7.975);
  const castro = at(42.8332, -7.7199);

  return (
    <g aria-hidden="true">
      <rect width={MAP_W} height={MAP_H} rx="28" fill="#eef6e8" />
      {hills.map((h, i) => (
        <ellipse key={`h${i}`} cx={h.x} cy={h.y} rx={h.rx} ry={h.ry} fill={h.tone > 0.5 ? "#dcedd2" : "#e4f1dc"} />
      ))}
      {fields.map((f, i) => (
        <rect key={`f${i}`} x={f.x} y={f.y} width={f.w} height={f.h} rx="5" transform={`rotate(${f.rot} ${f.x + f.w / 2} ${f.y + f.h / 2})`} fill={f.tone > 0.6 ? "#f5edc4" : f.tone > 0.3 ? "#d3e8c4" : "#c6e0b4"} opacity="0.9" />
      ))}
      {RIVERS.map((r, i) => {
        const d = smoothPath(r.map(project));
        return (
          <g key={`r${i}`}>
            <path d={d} fill="none" stroke="#9cc9e6" strokeWidth="26" strokeLinecap="round" />
            <path d={d} fill="none" stroke="#bfe0f2" strokeWidth="16" strokeLinecap="round" />
          </g>
        );
      })}
      {STREAMS.map((r, i) => (
        <path key={`s${i}`} d={smoothPath(r.map(project))} fill="none" stroke="#a9d3ec" strokeWidth="4" strokeLinecap="round" />
      ))}
      {trees.map((t, i) => (
        <g key={`t${i}`} transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})`}>
          <ellipse cx="1.5" cy={t.s * 0.9} rx={t.s * 0.8} ry={t.s * 0.3} fill="#000" opacity="0.06" />
          <circle r={t.s} fill={t.tone > 0.66 ? "#5a9e5c" : t.tone > 0.33 ? "#6fae66" : "#4f8f55"} />
          <circle r={t.s * 0.45} cx={-t.s * 0.3} cy={-t.s * 0.3} fill="#fff" opacity="0.12" />
        </g>
      ))}
      {/* Portomarín bridge */}
      <g transform={`translate(${bridge.x} ${bridge.y})`}>
        <rect x="-22" y="-6" width="44" height="12" rx="3" fill="#d8cdb8" stroke="#a5977d" strokeWidth="1.5" />
        {[-14, 0, 14].map((x) => (
          <path key={x} d={`M${x - 5} 6 a5 5 0 0 1 10 0`} fill="#9cc9e6" />
        ))}
      </g>
      {/* km 100 stone */}
      <g transform={`translate(${km100.x + 18} ${km100.y - 6})`}>
        <path d="M-6 12 L-5 -6 Q0 -10 5 -6 L6 12Z" fill="#e4ddcf" stroke="#9e957f" strokeWidth="1.2" />
        <rect x="-3.5" y="-4" width="7" height="6" fill="#002453" />
        <path d="M-2.5 6h4l-1.5-1.5M1.5 6l-1.5 1.5" stroke="#FFCD00" strokeWidth="1.2" fill="none" />
      </g>
      {/* castro roundhouses */}
      <g transform={`translate(${castro.x + 22} ${castro.y + 2})`} fill="#cdbfa6" stroke="#9c8b6e" strokeWidth="1">
        <circle r="7" cx="-6" cy="0" />
        <circle r="6" cx="7" cy="4" />
        <circle r="5" cx="2" cy="-8" />
      </g>
      {/* hórreo */}
      <g transform={`translate(${horreo.x - 26} ${horreo.y})`}>
        <rect x="-14" y="-4" width="28" height="9" fill="#c9b79a" stroke="#8b7a5e" strokeWidth="1" />
        <path d="M-17 -4 L0 -13 L17 -4Z" fill="#b5654d" />
        <path d="M-10 5v6M10 5v6M0 5v6" stroke="#8b7a5e" strokeWidth="2.4" />
      </g>
      {/* Monte do Gozo */}
      <path d={`M${gozo.x - 46} ${gozo.y + 18} Q${gozo.x} ${gozo.y - 30} ${gozo.x + 46} ${gozo.y + 18}Z`} fill="#c6e0b4" opacity="0.9" />
      {/* Cathedral */}
      <g transform={`translate(${cathedral.x} ${cathedral.y + 46})`}>
        <ellipse cx="0" cy="30" rx="74" ry="10" fill="#000" opacity="0.07" />
        <rect x="-40" y="-26" width="80" height="56" fill="#efe6d2" stroke="#b6a684" strokeWidth="1.5" />
        <rect x="-58" y="-62" width="22" height="92" fill="#f3ead6" stroke="#b6a684" strokeWidth="1.5" />
        <rect x="36" y="-62" width="22" height="92" fill="#f3ead6" stroke="#b6a684" strokeWidth="1.5" />
        <path d="M-61 -62 L-47 -88 L-33 -62Z M33 -62 L47 -88 L61 -62Z" fill="#c9b68f" stroke="#b6a684" strokeWidth="1.2" />
        <path d="M-40 -26 L0 -52 L40 -26Z" fill="#e3d6bb" stroke="#b6a684" strokeWidth="1.5" />
        <path d="M-12 30 V6 a12 12 0 0 1 24 0 V30Z" fill="#7a6a4f" />
        <circle cx="0" cy="-18" r="7" fill="#fff" stroke="#b6a684" strokeWidth="1.5" />
        <rect x="-52" y="-48" width="10" height="14" rx="5" fill="#7a6a4f" opacity="0.6" />
        <rect x="42" y="-48" width="10" height="14" rx="5" fill="#7a6a4f" opacity="0.6" />
      </g>
    </g>
  );
}

function Compass({ label }: { label: string }) {
  return (
    <g transform={`translate(${MAP_W - 54} 56)`} aria-hidden="true">
      <circle r="26" fill="#fff" opacity="0.9" stroke="#99a7bb" />
      {/* North points to the left in this rotated "scroll" map */}
      <path d="M-20 0 L4 -6 L4 6Z" fill="#002453" />
      <path d="M20 0 L-4 -6 L-4 6Z" fill="#99a7bb" />
      <text x="-30" y="-14" fontSize="13" fontWeight="800" fill="#002453" textAnchor="middle" fontFamily="var(--rdc-font-display)">
        {label}
      </text>
    </g>
  );
}

export function CaminoMap({
  memories,
  localities,
  nextSlug,
}: {
  memories: MapMemory[];
  localities: MapLocality[];
  nextSlug: string | null;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { position } = useGeo();
  const [selected, setSelected] = useState<number | null>(null);
  const routeD = useMemo(() => smoothPath(ROUTE.map(project)), []);

  // Group markers that would overlap (e.g. two milestones in the same town).
  const clusters = useMemo(() => {
    const out: { x: number; y: number; items: MapMemory[] }[] = [];
    for (const m of [...memories].sort((a, b) => a.number - b.number)) {
      const p = project(m);
      const c = out.find((c) => (c.x - p.x) ** 2 + (c.y - p.y) ** 2 < 24 * 24);
      if (c) c.items.push(m);
      else out.push({ x: p.x, y: p.y, items: [m] });
    }
    return out;
  }, [memories]);

  const userPt = position && inBounds(position) ? project(position) : null;
  const sel = selected != null ? clusters[selected] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="block h-auto w-full select-none rounded-[28px] shadow-[var(--shadow-soft)]"
        role="group"
        aria-label={t("map.title")}
      >
        <Scenery />
        <path d={routeD} fill="none" stroke="#c9b58c" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
        <path d={routeD} fill="none" stroke="#fbf3dc" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path d={routeD} fill="none" stroke="#FFCD00" strokeWidth="3.5" strokeDasharray="9 10" strokeLinecap="round" />
        <Compass label={t("map.compassNorth")} />

        {/* Locality labels */}
        {localities.map((l, i) => {
          const p = project(l);
          const left = i % 2 === 0;
          const w = l.name.length * 8.4 + 22;
          const x = left ? p.x - w - 22 : p.x + 22;
          return (
            <g key={l.slug} transform={`translate(${Math.max(6, Math.min(MAP_W - w - 6, x))} ${p.y - 13})`} aria-hidden="true">
              <rect width={w} height="26" rx="13" fill="#002453" />
              <text x={w / 2} y="17.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="var(--rdc-font-display)">
                {l.name}
              </text>
            </g>
          );
        })}

        {/* Approximate user position (only if shared in this session) */}
        {userPt && (
          <g transform={`translate(${userPt.x} ${userPt.y})`} aria-label={t("map.you")} role="img">
            <circle r="18" fill="#2f6fde" opacity="0.18" />
            <circle r="8" fill="#2f6fde" stroke="#fff" strokeWidth="3" />
          </g>
        )}

        {clusters.map((c, i) => {
          const states = c.items.map((m) => stateOf(m, nextSlug, position));
          const state: MarkerState = states.includes("nearby")
            ? "nearby"
            : states.includes("available")
              ? "available"
              : states.every((s) => s === "collected")
                ? "collected"
                : states.every((s) => s === "inactive")
                  ? "inactive"
                  : "locked";
          const label = c.items.map((m) => `${m.title} (${t(`state.${stateOf(m, nextSlug, position)}`)})`).join(", ");
          const r = c.items.some((m) => m.isMain) ? 17 : 14;
          const isSel = selected === i;
          return (
            <g
              key={i}
              transform={`translate(${c.x} ${c.y})`}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-pressed={isSel}
              data-testid={`map-marker-${c.items[0].slug}`}
              data-state={state}
              onClick={() => setSelected(isSel ? null : i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(isSel ? null : i);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>circle.ring]:stroke-[#FFCD00]"
            >
              {(state === "available" || state === "nearby") && <circle r={r + 4} fill="#FFCD00" className="pulse-ring" />}
              <circle className="ring" r={r + 4} fill="none" stroke={isSel ? "#002453" : "transparent"} strokeWidth="3" />
              <circle
                r={r}
                fill={state === "collected" ? "#FFCD00" : state === "available" || state === "nearby" ? "#002453" : "#eceff3"}
                stroke={state === "inactive" ? "#99a7bb" : state === "collected" ? "#002453" : "#fff"}
                strokeWidth="3"
                strokeDasharray={state === "inactive" ? "4 3" : undefined}
              />
              {state === "collected" && <path d="M-6 0.5 l4 4 l8 -8.5" fill="none" stroke="#002453" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />}
              {(state === "available" || state === "nearby") && (
                <path d="M-6 0 h10 m-4 -4.5 l4.5 4.5 l-4.5 4.5" fill="none" stroke="#FFCD00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              )}
              {(state === "locked" || state === "inactive") && (
                <g stroke="#8a96a8" strokeWidth="2" fill="none" strokeLinecap="round">
                  <rect x="-5.5" y="-1.5" width="11" height="8.5" rx="1.5" fill="#8a96a8" />
                  <path d="M-3.5 -1.5 v-2.5 a3.5 3.5 0 0 1 7 0 v2.5" />
                </g>
              )}
              {c.items.length > 1 && (
                <g transform={`translate(${r - 2} ${-r + 2})`}>
                  <circle r="9" fill="#fff" stroke="#002453" strokeWidth="1.5" />
                  <text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#002453" fontFamily="var(--rdc-font-display)">
                    {c.items.length}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-navy-700" aria-hidden="true">
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-navy bg-sun" />{t("map.legendCollected")}</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-navy ring-2 ring-sun" />{t("map.legendAvailable")}</li>
        <li className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-navy-100 ring-1 ring-navy-300" />{t("map.legendLocked")}</li>
      </ul>

      {sel && (
        <div className="fade-up absolute inset-x-2 bottom-12 z-10 rounded-2xl border border-navy-100 bg-white p-3 shadow-[var(--shadow-lift)]" role="dialog" aria-label={sel.items[0].localityName}>
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-extrabold uppercase tracking-wide text-navy-500">{t("map.memoriesHere", { count: sel.items.length })}</p>
            <button type="button" onClick={() => setSelected(null)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-navy-50" aria-label={t("common.close")}>
              <Icon name="close" size={18} />
            </button>
          </div>
          <ul className="mt-1 space-y-2">
            {sel.items.map((m) => {
              const st = stateOf(m, nextSlug, position);
              const dist = position ? distanceM(position, m) : null;
              return (
                <li key={m.slug} className="rounded-xl bg-navy-50 p-2.5">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/illustrations/${m.illustration}.svg`} alt="" width={56} height={56} className={`h-14 w-14 flex-none rounded-xl bg-white ${m.owned ? "" : "locked-art"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-extrabold text-navy-500">
                        {String(m.number).padStart(2, "0")}/{m.total} · {m.placeName}
                      </p>
                      <p className="truncate font-display font-bold">{m.title}</p>
                      <p className="text-xs font-semibold text-navy-700">
                        {t(`state.${st}`)}
                        {dist != null && !m.owned ? ` · ${t("home.distanceAway", { distance: formatDistance(dist, locale) })}` : ""}
                      </p>
                    </div>
                    <Link href={`/recuerdo/${m.slug}`} className="grid h-10 w-10 flex-none place-items-center rounded-full bg-white text-navy shadow-sm" aria-label={t("memory.openDetails", { title: m.title })}>
                      <Icon name="arrowRight" size={18} />
                    </Link>
                  </div>
                  {!m.owned && m.availability === "available" && (
                    <div className="mt-2">
                      <CollectButton memory={{ slug: m.slug, title: m.title, placeName: m.placeName, lat: m.lat, lon: m.lon, illustration: m.illustration, number: m.number, total: m.total }} size="sm" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export { BOUNDS };
