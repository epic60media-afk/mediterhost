/**
 * Approximate trace of the Camino Francés between Sarria and Santiago,
 * through the villages it crosses. Used only to draw the illustrated map.
 */
export type LatLon = { lat: number; lon: number };

export const ROUTE: (LatLon & { name?: string })[] = [
  { lat: 42.7794, lon: -7.4165, name: "Sarria" },
  { lat: 42.7784, lon: -7.4238, name: "Ponte da Áspera" },
  { lat: 42.7667, lon: -7.45, name: "Barbadelo" },
  { lat: 42.7745, lon: -7.4925 },
  { lat: 42.7832, lon: -7.533, name: "Ferreiros" },
  { lat: 42.7856, lon: -7.5426, name: "A Pena" },
  { lat: 42.7935, lon: -7.5735 },
  { lat: 42.8012, lon: -7.6005 },
  { lat: 42.8072, lon: -7.6158, name: "Portomarín" },
  { lat: 42.8165, lon: -7.6575 },
  { lat: 42.8254, lon: -7.6961, name: "Gonzar" },
  { lat: 42.8332, lon: -7.7199, name: "Castromaior" },
  { lat: 42.8444, lon: -7.7485, name: "Ventas de Narón" },
  { lat: 42.859, lon: -7.7804, name: "Ligonde" },
  { lat: 42.8668, lon: -7.8222 },
  { lat: 42.8736, lon: -7.8694, name: "Palas de Rei" },
  { lat: 42.8789, lon: -7.9278, name: "Casanova" },
  { lat: 42.8882, lon: -7.9655, name: "Leboreiro" },
  { lat: 42.9084, lon: -7.9988, name: "Furelos" },
  { lat: 42.9146, lon: -8.0137, name: "Melide" },
  { lat: 42.9161, lon: -8.0787, name: "Boente" },
  { lat: 42.9308, lon: -8.1303, name: "Ribadiso" },
  { lat: 42.9266, lon: -8.1636, name: "Arzúa" },
  { lat: 42.9185, lon: -8.2335 },
  { lat: 42.9135, lon: -8.2835 },
  { lat: 42.908, lon: -8.3235 },
  { lat: 42.9053, lon: -8.3622, name: "O Pedrouzo" },
  { lat: 42.9059, lon: -8.3938, name: "Amenal" },
  { lat: 42.9054, lon: -8.4068 },
  { lat: 42.8991, lon: -8.4446, name: "Lavacolla" },
  { lat: 42.8927, lon: -8.4921, name: "San Marcos" },
  { lat: 42.8893, lon: -8.4937, name: "Monte do Gozo" },
  { lat: 42.8836, lon: -8.5262 },
  { lat: 42.8805, lon: -8.5457, name: "Santiago" },
];

/** River Miño reservoir at Portomarín (stylised band). */
export const RIVERS: LatLon[][] = [
  [
    { lat: 42.952, lon: -7.598 },
    { lat: 42.905, lon: -7.612 },
    { lat: 42.86, lon: -7.62 },
    { lat: 42.83, lon: -7.612 },
    { lat: 42.808, lon: -7.62 },
    { lat: 42.785, lon: -7.631 },
    { lat: 42.758, lon: -7.648 },
  ],
];

export const STREAMS: LatLon[][] = [
  [
    { lat: 42.95, lon: -8.005 },
    { lat: 42.912, lon: -8.002 },
    { lat: 42.88, lon: -7.99 },
  ],
  [
    { lat: 42.952, lon: -8.14 },
    { lat: 42.929, lon: -8.136 },
    { lat: 42.9, lon: -8.128 },
  ],
  [
    { lat: 42.95, lon: -7.43 },
    { lat: 42.78, lon: -7.418 },
    { lat: 42.758, lon: -7.405 },
  ],
];

export const BOUNDS = { latMin: 42.752, latMax: 42.952, lonMin: -8.585, lonMax: -7.385 };

/**
 * Vertical "scroll" projection: the route runs from Sarria (top) to
 * Santiago (bottom). East is up and north is left (compass on the map).
 * Latitude is exaggerated so the narrow corridor reads well on a phone.
 */
export const MAP_W = 560;
export const MAP_H = 1000;
const PAD = 40;
const COS = Math.cos((42.85 * Math.PI) / 180);
const KM_PER_DEG = 111.32;
const LAT_EXAGGERATION = 2.6;

export function project(p: LatLon): { x: number; y: number } {
  const spanX = (BOUNDS.latMax - BOUNDS.latMin) * KM_PER_DEG * LAT_EXAGGERATION;
  const spanY = (BOUNDS.lonMax - BOUNDS.lonMin) * KM_PER_DEG * COS;
  const sx = (MAP_W - PAD * 2) / spanX;
  const sy = (MAP_H - PAD * 2) / spanY;
  const s = Math.min(sx, sy);
  const usedW = spanX * s;
  const usedH = spanY * s;
  const ox = (MAP_W - usedW) / 2;
  const oy = (MAP_H - usedH) / 2;
  const x = ox + (BOUNDS.latMax - p.lat) * KM_PER_DEG * LAT_EXAGGERATION * s;
  const y = oy + (BOUNDS.lonMax - p.lon) * KM_PER_DEG * COS * s;
  return { x, y };
}

export function inBounds(p: LatLon): boolean {
  return p.lat >= BOUNDS.latMin && p.lat <= BOUNDS.latMax && p.lon >= BOUNDS.lonMin && p.lon <= BOUNDS.lonMax;
}

/** Smooth path through points (Catmull-Rom → cubic Bézier). */
export function smoothPath(points: { x: number; y: number }[], tension = 0.5): string {
  if (points.length < 2) return "";
  let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension * 2;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension * 2;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension * 2;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension * 2;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/** Inverse of `project` (used by the backoffice point picker). */
export function unproject(x: number, y: number): LatLon {
  const spanX = (BOUNDS.latMax - BOUNDS.latMin) * KM_PER_DEG * LAT_EXAGGERATION;
  const spanY = (BOUNDS.lonMax - BOUNDS.lonMin) * KM_PER_DEG * COS;
  const s = Math.min((MAP_W - PAD * 2) / spanX, (MAP_H - PAD * 2) / spanY);
  const ox = (MAP_W - spanX * s) / 2;
  const oy = (MAP_H - spanY * s) / 2;
  return {
    lat: BOUNDS.latMax - (x - ox) / (KM_PER_DEG * LAT_EXAGGERATION * s),
    lon: BOUNDS.lonMax - (y - oy) / (KM_PER_DEG * COS * s),
  };
}
