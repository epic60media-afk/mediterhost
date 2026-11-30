/**
 * Geometry of the brand mark (viewBox 0 0 100 100): a natural scallop with
 * banded ribs, tilted, sitting on a round navy "pilgrim stamp".
 * Shared by the React logo and the static asset generator.
 */
const H = { x: 50, y: 84 };
const RX = 40;
const RY = 58;
const RIBS = 13;
const A0 = 12;
const A1 = 168;

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (deg: number, k = 1) => ({ x: H.x + RX * k * Math.cos(rad(deg)), y: H.y - RY * k * Math.sin(rad(deg)) });
const f = (n: number) => Math.round(n * 100) / 100;
const step = (A1 - A0) / RIBS;

export function shellOutline(): string {
  const p0 = pt(A0);
  let d = `M${H.x} ${H.y} L${f(p0.x)} ${f(p0.y)}`;
  for (let i = 0; i < RIBS; i++) {
    const mid = pt(A0 + step * (i + 0.5), 1.07);
    const end = pt(A0 + step * (i + 1));
    d += ` Q${f(mid.x)} ${f(mid.y)} ${f(end.x)} ${f(end.y)}`;
  }
  return d + " Z";
}

/** Alternate rib bands (every other wedge), painted in a deeper gold. */
export function shellBands(): string {
  let d = "";
  for (let i = 0; i < RIBS; i += 2) {
    const s = pt(A0 + step * i);
    const mid = pt(A0 + step * (i + 0.5), 1.07);
    const e = pt(A0 + step * (i + 1));
    d += `M${H.x} ${H.y} L${f(s.x)} ${f(s.y)} Q${f(mid.x)} ${f(mid.y)} ${f(e.x)} ${f(e.y)} Z `;
  }
  return d.trim();
}

export function shellEars(): string {
  return "M33 79 L67 79 Q69 79 68 81 L61 91 Q60 92.5 58 92.5 L42 92.5 Q40 92.5 39 91 L32 81 Q31 79 33 79 Z";
}

export const SHELL_TILT = -14;
export const BADGE = { cx: 50, cy: 54, r: 44 };
