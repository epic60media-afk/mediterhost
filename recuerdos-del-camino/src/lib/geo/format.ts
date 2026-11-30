/** Shared (server + client) distance helpers. */
const R = 6371008.8;
export function distanceM(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(m: number, locale: string): string {
  const loc = locale === "en" ? "en-GB" : locale === "gl" ? "gl-ES" : "es-ES";
  if (m < 1000) return `${new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(Math.round(m / 10) * 10)} m`;
  return `${new Intl.NumberFormat(loc, { maximumFractionDigits: m < 10_000 ? 1 : 0 }).format(m / 1000)} km`;
}
