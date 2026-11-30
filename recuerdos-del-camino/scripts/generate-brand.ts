/* Generates static brand assets: logo SVGs (text converted to paths), favicon and PWA icons. */
import fs from "node:fs";
import path from "node:path";
import opentype from "opentype.js";
import sharp from "sharp";
import { BADGE, SHELL_TILT, shellBands, shellEars, shellOutline } from "../src/lib/brand/shell";

const NAVY = "#002453";
const SUN = "#FFCD00";
const root = path.resolve(__dirname, "..");
const out = (p: string) => path.join(root, "public", p);
const font = (f: string) => opentype.loadSync(path.join(root, "node_modules/@fontsource", f));
const mont800 = font("montserrat/files/montserrat-latin-800-normal.woff");
const nunito700 = font("nunito/files/nunito-latin-700-normal.woff");

const GOLD = "#E8A900";
/** Brand mark: navy stamp + tilted banded scallop. `badge=false` draws the shell alone. */
function shellGroup(opts: { badge?: boolean; ring?: string | false } = {}) {
  const badge = opts.badge ?? true;
  const shell = `<g transform="rotate(${SHELL_TILT} 50 60)">
<path d="${shellEars()}" fill="${SUN}" stroke="${NAVY}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="${shellOutline()}" fill="${SUN}"/>
<path d="${shellBands()}" fill="${GOLD}"/>
<path d="${shellOutline()}" fill="none" stroke="${NAVY}" stroke-width="2.6" stroke-linejoin="round"/>
</g>`;
  if (!badge) return shell;
  return `<circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r}" fill="${NAVY}"/>
${opts.ring === false ? "" : `<circle cx="${BADGE.cx}" cy="${BADGE.cy}" r="${BADGE.r - 4}" fill="none" stroke="${opts.ring ?? SUN}" stroke-width="1.4" stroke-dasharray="2.2 3"/>`}
<g transform="translate(53 53) scale(0.8) translate(-50 -59)">${shell}</g>`;
}

function textPath(f: opentype.Font, text: string, x: number, y: number, size: number, fill: string, letterSpacing = 0) {
  const p = f.getPath(text, x, y, size, { letterSpacing });
  const bb = p.getBoundingBox();
  return { svg: `<path d="${p.toPathData(2)}" fill="${fill}"/>`, width: bb.x2 - x };
}

// Horizontal logo: shell + "Recuerdos del Camino" + tagline
function logo(dark = false) {
  const text = dark ? "#FFFFFF" : NAVY;
  const t1 = textPath(mont800, "Recuerdos", 118, 52, 40, text);
  const t2 = textPath(mont800, "del Camino", 118, 94, 40, text);
  const t3 = textPath(nunito700, "CAMINA · DESCUBRE · COLECCIONA", 120, 124, 15.5, dark ? SUN : "#4d6687", 0.08);
  const w = Math.ceil(Math.max(t1.width, t2.width, t3.width) + 128);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 136" width="${w}" height="136" role="img" aria-label="Recuerdos del Camino">
<title>Recuerdos del Camino</title>
<g transform="translate(0 6) scale(1.12)">${shellGroup()}</g>
${t1.svg}${t2.svg}${t3.svg}
</svg>`;
}

// Stacked logo for square uses (login, share images)
function logoStacked() {
  const t1 = textPath(mont800, "Recuerdos del Camino", 0, 0, 44, NAVY);
  const t3 = textPath(nunito700, "CAMINA · DESCUBRE · COLECCIONA", 0, 0, 17, "#4d6687", 0.08);
  const w = Math.ceil(Math.max(t1.width, t3.width)) + 20;
  const x1 = (w - t1.width) / 2;
  const x3 = (w - t3.width) / 2;
  const a = textPath(mont800, "Recuerdos del Camino", x1, 200, 44, NAVY).svg;
  const b = textPath(nunito700, "CAMINA · DESCUBRE · COLECCIONA", x3, 236, 17, "#4d6687", 0.08).svg;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 250" width="${w}" height="250" role="img" aria-label="Recuerdos del Camino">
<title>Recuerdos del Camino</title>
<g transform="translate(${w / 2 - 75} 0) scale(1.5)">${shellGroup()}</g>${a}${b}</svg>`;
}

/** Square icon. `scale` = % of the canvas covered by the 100-unit mark. */
const shellIcon = (bg: string | null, scale: number, badge = true) => {
  const size = 512;
  const s = (size * scale) / 100 / 100;
  const off = (size - 100 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
${bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : ""}
<g transform="translate(${off} ${off - s * 4}) scale(${s})">${shellGroup({ badge })}</g></svg>`;
};

async function main() {
  fs.writeFileSync(out("brand/logo.svg"), logo(false));
  fs.writeFileSync(out("brand/logo-dark.svg"), logo(true));
  fs.writeFileSync(out("brand/logo-stacked.svg"), logoStacked());
  fs.writeFileSync(
    out("brand/shell.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${shellGroup()}</svg>`,
  );
  fs.writeFileSync(
    out("brand/shell-plain.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">${shellGroup({ badge: false })}</svg>`,
  );
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><g transform="translate(50 50) scale(1.1) translate(-50 -54)">${shellGroup({ ring: false })}</g></svg>`;
  fs.writeFileSync(out("icons/favicon.svg"), favicon);

  // "any" icon: the round stamp on white; maskable: shell on full navy with safe zone.
  const any = Buffer.from(shellIcon("#FFFFFF", 92));
  const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${NAVY}"/>
<g transform="translate(262 262) scale(3.7) translate(-50 -59)">${shellGroup({ badge: false })}</g></svg>`;
  const maskable = Buffer.from(maskableSvg);
  await sharp(any).resize(192, 192).png().toFile(out("icons/icon-192.png"));
  await sharp(any).resize(512, 512).png().toFile(out("icons/icon-512.png"));
  await sharp(maskable).resize(512, 512).png().toFile(out("icons/icon-maskable-512.png"));
  await sharp(maskable).resize(192, 192).png().toFile(out("icons/icon-maskable-192.png"));
  const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${NAVY}"/>
<g transform="translate(262 262) scale(4.2) translate(-50 -59)">${shellGroup({ badge: false })}</g></svg>`;
  await sharp(Buffer.from(apple)).resize(180, 180).png().toFile(out("apple-touch-icon.png"));
  await sharp(Buffer.from(favicon)).resize(32, 32).png().toFile(out("icons/favicon-32.png"));
  await sharp(Buffer.from(favicon)).resize(48, 48).png().toFile(out("icons/favicon-48.png"));
  console.log("Brand assets generated.");
}
main();
