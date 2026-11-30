/* Generates the original card illustrations (public/illustrations/*.svg). */
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(__dirname, "../public/illustrations");
fs.mkdirSync(OUT, { recursive: true });

const NAVY = "#002453";
const SUN = "#FFCD00";
const STONE = "#d9d2c3";
const STONE_D = "#a99f8b";
const W = 400;
const H = 300;

type Opts = { sky?: [string, string]; sun?: { x: number; y: number; r: number } | null; hills?: boolean; ground?: string };

function frame(id: string, body: string, o: Opts = {}) {
  const [s1, s2] = o.sky ?? ["#cfe3f5", "#fff3d6"];
  const sun = o.sun === undefined ? { x: 320, y: 64, r: 26 } : o.sun;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>
<linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE48A"/><stop offset="0.5" stop-color="#FFCD00"/><stop offset="1" stop-color="#D99A00"/></linearGradient>
<filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#002453" flood-opacity="0.18"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#${id}-sky)"/>
${sun ? `<circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="#FFE27A" opacity="0.85"/>` : ""}
${o.hills === false ? "" : hills(o.ground)}
${body}
</svg>`;
}

function hills(ground = "#7bb56c") {
  return `<path d="M0 170 C60 140 120 150 190 140 S320 120 400 140 V300 H0Z" fill="#c4e0b2"/>
<path d="M0 200 C80 175 150 190 230 178 S350 168 400 182 V300 H0Z" fill="#a5d090"/>
<path d="M0 236 C90 220 180 232 270 222 S370 216 400 224 V300 H0Z" fill="${ground}"/>`;
}

function tree(x: number, y: number, s = 1, tone = "#4f8f55") {
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-2" width="6" height="22" rx="2" fill="#7a5c3e"/><ellipse cx="0" cy="-14" rx="17" ry="22" fill="${tone}"/><ellipse cx="-6" cy="-22" rx="7" ry="8" fill="#fff" opacity="0.12"/></g>`;
}

function eucalyptus(x: number, y: number, h: number) {
  return `<g transform="translate(${x} ${y})"><path d="M-3 0 L-2 ${-h} L2 ${-h} L3 0Z" fill="#cfc6b4"/><path d="M-2 ${-h * 0.4} l-12 -18 M2 ${-h * 0.6} l12 -16" stroke="#cfc6b4" stroke-width="2.5"/><ellipse cx="0" cy="${-h - 6}" rx="22" ry="16" fill="#6f9f7a"/><ellipse cx="-14" cy="${-h * 0.62 - 14}" rx="12" ry="9" fill="#7fae86"/><ellipse cx="14" cy="${-h * 0.75 - 12}" rx="12" ry="9" fill="#5f8f6c"/></g>`;
}

function trail(d: string, w = 30) {
  return `<path d="${d}" fill="none" stroke="#f3e6c4" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${SUN}" stroke-width="3" stroke-dasharray="8 10" stroke-linecap="round" opacity="0.9"/>`;
}

function pilgrim(x: number, y: number, s = 1, facing: 1 | -1 = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s * facing} ${s})">
<ellipse cx="0" cy="2" rx="14" ry="3" fill="#000" opacity="0.12"/>
<path d="M-5 0 L-3 -26 L3 -26 L6 0" fill="none" stroke="${NAVY}" stroke-width="5" stroke-linecap="round"/>
<rect x="-7" y="-50" width="14" height="27" rx="6" fill="#4d6687"/>
<rect x="-15" y="-50" width="11" height="22" rx="4" fill="#c0703a"/>
<circle cx="0" cy="-58" r="7" fill="#f1c9a5"/>
<path d="M-8 -61 Q0 -70 8 -61Z" fill="#b5773e"/>
<path d="M11 -46 L16 2" stroke="#7a5c3e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-15 -44 l5 4 l-5 4z" fill="${SUN}"/>
</g>`;
}

function shell(cx: number, cy: number, r: number, fill = SUN, line = NAVY, sw = 2.2, tilt = -14) {
  // Natural scallop: many banded ribs (no drawn rib lines), tilted, with ears.
  const n = 15;
  const a0 = 198;
  const a1 = 342;
  const step = (a1 - a0) / n;
  const toXY = (deg: number, k = 1) => [cx + r * k * Math.cos((deg * Math.PI) / 180), cy + r * 0.98 * k * Math.sin((deg * Math.PI) / 180)];
  const hx = cx;
  const hy = cy + r * 0.6;
  let outline = `M${hx} ${hy}`;
  let bands = "";
  for (let i = 0; i <= n; i++) {
    const [x, y] = toXY(a0 + step * i);
    if (i === 0) outline += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    else {
      const [mx, my] = toXY(a0 + step * (i - 0.5), 1.06);
      outline += ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
      if (i % 2 === 0) {
        const [sx, sy] = toXY(a0 + step * (i - 1));
        bands += `M${hx} ${hy} L${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}Z `;
      }
    }
  }
  outline += "Z";
  const ear = `M${cx - r * 0.38} ${cy + r * 0.52} L${cx + r * 0.38} ${cy + r * 0.52} L${cx + r * 0.22} ${cy + r * 0.76} L${cx - r * 0.22} ${cy + r * 0.76}Z`;
  const band = fill === "none" ? "none" : "#000";
  return `<g transform="rotate(${tilt} ${cx} ${cy})"><path d="${ear}" fill="${fill}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/><path d="${outline}" fill="${fill}"/><path d="${bands}" fill="${band}" opacity="${fill === "none" ? 0 : 0.13}"/><path d="${outline}" fill="none" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/></g>`;
}

const S: Record<string, string> = {};

/* 01 La mochila — Sarria */
S.mochila = frame(
  "mo",
  `<g transform="translate(66 150)"><path d="M0 40 L6 -16 Q20 -26 34 -16 L40 40Z" fill="${STONE}" stroke="${STONE_D}" stroke-width="2"/><path d="M4 -16 h32 v-6 h-6 v4 h-6 v-4 h-8 v4 h-6 v-4 h-6z" fill="${STONE}" stroke="${STONE_D}" stroke-width="1.5"/><rect x="16" y="4" width="8" height="12" rx="4" fill="#7a6a4f" opacity="0.6"/></g>
${tree(40, 215, 0.9)}${tree(360, 208, 1.1, "#5a9e5c")}
${trail("M150 300 C170 260 200 240 240 225 S320 205 360 200", 34)}
<g filter="url(#mo-soft)" transform="translate(190 108)">
<path d="M-6 6 Q-8 -30 30 -34 Q68 -30 66 6 L70 112 Q30 124 -10 112Z" fill="#1a3a66"/>
<path d="M2 50 h56 v44 q-28 10 -56 0z" fill="#264d80"/>
<rect x="18" y="58" width="24" height="5" rx="2.5" fill="${SUN}"/>
<path d="M10 -20 Q30 -44 50 -20" fill="none" stroke="#0f2c55" stroke-width="7" stroke-linecap="round"/>
<path d="M-6 20 Q-22 50 -14 100" stroke="#0f2c55" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M66 20 Q82 50 74 100" stroke="#0f2c55" stroke-width="6" fill="none" stroke-linecap="round"/>
<g transform="translate(30 22)">${shell(0, 0, 18)}</g>
<path d="M84 -40 L74 128" stroke="#8a6440" stroke-width="5" stroke-linecap="round"/>
<path d="M84 -40 q6 -4 4 4" stroke="#8a6440" stroke-width="5" fill="none" stroke-linecap="round"/>
<g transform="translate(86 6)"><path d="M0 0 q-8 -2 -6 -10 q4 -6 10 -2 q8 -10 16 0 q10 14 -2 26 q-12 10 -22 -2 q-6 -8 4 -12z" fill="#d79a4a" stroke="#9b6a2e" stroke-width="1.5"/></g>
</g>`,
);

/* 02 El mojón del km 100 */
S.mojon = frame(
  "mj",
  `${tree(60, 200, 1.1)}${tree(96, 210, 0.8, "#5a9e5c")}${tree(350, 205, 1.2, "#4b8752")}
${trail("M70 300 C110 250 150 232 200 226 S300 214 400 206", 36)}
<g filter="url(#mj-soft)" transform="translate(236 70)">
<path d="M-38 168 L-34 6 Q0 -16 34 6 L38 168Z" fill="#e4ded2" stroke="${STONE_D}" stroke-width="2.5"/>
<path d="M-26 40 q6 4 0 10 M18 90 q6 4 0 10 M-14 130 q6 3 0 8" stroke="#c7bfae" stroke-width="2" fill="none"/>
<rect x="-24" y="10" width="48" height="44" rx="4" fill="${NAVY}"/>
<g transform="translate(0 32)">${shell(0, 0, 16, SUN, SUN, 1, 0)}</g>
<rect x="-26" y="66" width="52" height="24" rx="3" fill="#f7f4ee" stroke="#b9b09d"/>
<text x="0" y="84" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="15" fill="${NAVY}">100,000</text>
<path d="M-18 108 h28 l-8 -8 m8 8 l-8 8" stroke="${SUN}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</g>`,
);

/* 03 El puente — Portomarín */
S.puente = frame(
  "pu",
  `<path d="M0 190 C80 186 160 196 240 192 S360 186 400 190 V300 H0Z" fill="#9cc9e6"/>
<path d="M0 214 C100 208 200 222 300 214 S380 210 400 212" stroke="#c9e6f5" stroke-width="4" fill="none" opacity="0.8"/>
<path d="M230 130 C270 104 330 100 400 108 V196 H230Z" fill="#a5d090"/>
<g transform="translate(300 64)">
<rect x="-26" y="20" width="52" height="40" fill="#efe6d2" stroke="#b6a684" stroke-width="2"/>
<path d="M-26 20 v-8 h8 v4 h6 v-4 h8 v4 h6 v-4 h8 v4 h6 v-4 h4 v8" fill="#efe6d2" stroke="#b6a684" stroke-width="1.5"/>
<circle cx="0" cy="36" r="7" fill="#fff" stroke="#b6a684" stroke-width="1.5"/>
<path d="M-8 60 v-12 a8 8 0 0 1 16 0 v12" fill="#7a6a4f"/>
<rect x="-44" y="36" width="16" height="24" fill="#f3ead6" stroke="#b6a684"/><path d="M-46 36 l10 -8 l10 8z" fill="#c26a4e"/>
<rect x="30" y="40" width="18" height="20" fill="#f3ead6" stroke="#b6a684"/><path d="M28 40 l11 -8 l11 8z" fill="#c26a4e"/>
</g>
<g filter="url(#pu-soft)">
<path d="M0 156 H300 V170 H0Z" fill="#d8cdb8" stroke="#a5977d" stroke-width="2"/>
${[30, 90, 150, 210, 270].map((x) => `<path d="M${x - 22} 170 v40 h8 v-14 a14 14 0 0 1 28 0 v14 h8 v-40z" fill="#cdbfa6" stroke="#a5977d" stroke-width="1.5"/>`).join("")}
<path d="M0 150 H300" stroke="#a5977d" stroke-width="3"/>
</g>
${pilgrim(120, 152, 0.6)}${pilgrim(150, 152, 0.55)}
<g stroke="#c7a978" stroke-width="2">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${300 + i * 6} ${156 - i * 6} h10"/>`).join("")}</g>`,
  { hills: false, sun: { x: 80, y: 60, r: 24 } },
);

/* 04 San Nicolás — fortress church */
S["san-nicolas"] = frame(
  "sn",
  `<g filter="url(#sn-soft)" transform="translate(200 60)">
<rect x="-110" y="40" width="220" height="150" fill="#eadfc6" stroke="#b6a684" stroke-width="2.5"/>
<rect x="-128" y="20" width="30" height="170" fill="#e3d7bc" stroke="#b6a684" stroke-width="2.5"/>
<rect x="98" y="20" width="30" height="170" fill="#e3d7bc" stroke="#b6a684" stroke-width="2.5"/>
${Array.from({ length: 9 }, (_, i) => `<rect x="${-104 + i * 24}" y="28" width="14" height="14" fill="#eadfc6" stroke="#b6a684" stroke-width="2"/>`).join("")}
<path d="M-128 20 v-10 h10 v6 h10 v-6 h10 v10 M98 20 v-10 h10 v6 h10 v-6 h10 v10" fill="#e3d7bc" stroke="#b6a684" stroke-width="2"/>
<circle cx="0" cy="86" r="26" fill="#f6efdf" stroke="#b6a684" stroke-width="2.5"/>
${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M0 86 L${(26 * Math.cos(a)).toFixed(1)} ${(86 + 26 * Math.sin(a)).toFixed(1)}" stroke="#b6a684" stroke-width="1.6"/>`; }).join("")}
<circle cx="0" cy="86" r="7" fill="#e3c36e" stroke="#b6a684"/>
<path d="M-44 190 V150 a44 44 0 0 1 88 0 V190" fill="#d6c7a6" stroke="#b6a684" stroke-width="2.5"/>
<path d="M-34 190 V152 a34 34 0 0 1 68 0 V190" fill="#c9b893" stroke="#b6a684" stroke-width="2"/>
<path d="M-24 190 V156 a24 24 0 0 1 48 0 V190Z" fill="#6f5c40"/>
<path d="M-24 156 a24 24 0 0 1 48 0Z" fill="#d6c7a6" stroke="#b6a684" stroke-width="1.5"/>
<circle cx="0" cy="146" r="5" fill="#b6a684"/>
</g>
<path d="M0 252 H400 V300 H0Z" fill="#cdbfa6"/>
<path d="M0 252 H400" stroke="#b6a684" stroke-width="2"/>
${pilgrim(330, 266, 0.55, -1)}`,
  { hills: false, sun: { x: 60, y: 54, r: 22 } },
);

/* 05 El castro */
S.castro = frame(
  "ca",
  `<path d="M60 230 C110 120 290 120 350 230Z" fill="#b8d6a2"/>
<path d="M90 222 C130 150 270 150 320 222" fill="none" stroke="#a89a7d" stroke-width="7" stroke-linecap="round"/>
<path d="M120 196 C150 160 250 160 284 196" fill="none" stroke="#a89a7d" stroke-width="6" stroke-linecap="round"/>
${[[160, 176, 18], [205, 166, 22], [250, 178, 18], [186, 196, 14], [232, 198, 15]].map(([x, y, r]) => `<g filter="url(#ca-soft)"><ellipse cx="${x}" cy="${y + r * 0.4}" rx="${r}" ry="${r * 0.38}" fill="#cbbb9a"/><rect x="${x - r}" y="${y - r * 0.5}" width="${r * 2}" height="${r * 0.9}" fill="#d9ccb0" stroke="#a89a7d" stroke-width="1.5"/><path d="M${x - r - 3} ${y - r * 0.5} Q${x} ${y - r * 1.8} ${x + r + 3} ${y - r * 0.5}Z" fill="#c9a65a" stroke="#9b7b3a" stroke-width="1.5"/></g>`).join("")}
${trail("M0 290 C90 268 200 262 400 250", 26)}
${tree(40, 236, 0.9)}${tree(370, 232, 1)}
${pilgrim(80, 282, 0.55)}`,
);

/* 06 La flecha */
S.flecha = frame(
  "fl",
  `${tree(330, 190, 1.2, "#4b8752")}
${trail("M60 300 C140 260 220 250 400 236", 38)}
<g filter="url(#fl-soft)">
<path d="M20 120 H250 V238 H20Z" fill="#cdc4b2"/>
${Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${22 + c * 38 + (r % 2) * 18}" y="${122 + r * 23}" width="34" height="19" rx="4" fill="${(r + c) % 3 === 0 ? "#d9d2c3" : (r + c) % 3 === 1 ? "#c9c0ad" : "#e2dbcc"}"/>`).join("")).join("")}
</g>
<path d="M60 182 H170 L170 156 L222 194 L170 232 L170 206 H60Z" fill="${SUN}" stroke="#d99a00" stroke-width="2" stroke-linejoin="round" transform="rotate(-4 140 194)"/>
<g transform="translate(300 150)"><rect x="-4" y="0" width="8" height="78" fill="#8a6440"/><path d="M-30 6 H18 L30 18 L18 30 H-30Z" fill="${SUN}" stroke="#d99a00" stroke-width="1.5"/></g>`,
);

/* 07 Leboreiro */
S.leboreiro = frame(
  "le",
  `<g filter="url(#le-soft)" transform="translate(150 80)">
<path d="M-70 150 V40 L0 -10 L70 40 V150Z" fill="#e6dcc4" stroke="#b6a684" stroke-width="2.5"/>
<rect x="-8" y="-34" width="16" height="26" fill="#e6dcc4" stroke="#b6a684" stroke-width="2"/><path d="M-12 -34 L0 -48 L12 -34Z" fill="#b5654d"/>
<path d="M-6 -22 a6 6 0 0 1 12 0 v6 h-12z" fill="#6f5c40"/>
<path d="M-34 150 V96 a34 34 0 0 1 68 0 V150" fill="#d6c7a6" stroke="#b6a684" stroke-width="2.5"/>
<path d="M-22 150 V100 a22 22 0 0 1 44 0 V150Z" fill="#6f5c40"/>
<path d="M-22 100 a22 22 0 0 1 44 0Z" fill="#ede3cd" stroke="#b6a684"/>
<path d="M0 82 q-6 4 -6 12 h12 q0 -8 -6 -12z M0 76 a4 4 0 1 1 0.1 0z" fill="#8a7a5c"/>
<path d="M70 150 V70 a40 40 0 0 1 40 40 V150Z" fill="#e1d6bc" stroke="#b6a684" stroke-width="2.5"/>
</g>
<g filter="url(#le-soft)" transform="translate(320 168)">
<rect x="-40" y="-14" width="80" height="26" fill="#c9b79a" stroke="#8b7a5e" stroke-width="1.5"/>
${Array.from({ length: 7 }, (_, i) => `<path d="M${-34 + i * 11} -12 v22" stroke="#a8946f" stroke-width="2"/>`).join("")}
<path d="M-46 -14 L0 -34 L46 -14Z" fill="#b5654d"/><path d="M0 -34 v-8 M-3 -40 h6" stroke="#8b7a5e" stroke-width="2"/>
${[-30, 0, 30].map((x) => `<path d="M${x - 5} 12 h10 v28 h-10z" fill="#bfae8e" stroke="#8b7a5e"/><rect x="${x - 8}" y="10" width="16" height="4" fill="#a8946f"/>`).join("")}
</g>
<path d="M0 262 C120 250 280 252 400 244 V300 H0Z" fill="#cbbfa3"/>
${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${14 + i * 28}" cy="${272 + (i % 2) * 10}" rx="12" ry="6" fill="#bfb293"/>`).join("")}`,
  { sun: { x: 360, y: 56, r: 22 } },
);

/* 08 El encuentro — two ways become one + pulpo */
S.encuentro = frame(
  "en",
  `${trail("M0 196 C80 200 150 216 200 240", 24)}${trail("M400 186 C320 196 250 214 200 240", 24)}${trail("M200 240 C200 260 196 280 192 300", 30)}
<g transform="translate(88 168)"><rect x="-3" y="0" width="6" height="44" fill="#8a6440"/><rect x="-34" y="2" width="68" height="16" rx="3" fill="${NAVY}"/><text x="0" y="14" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#fff">PRIMITIVO</text></g>
<g transform="translate(338 162)"><rect x="-3" y="0" width="6" height="44" fill="#8a6440"/><rect x="-28" y="2" width="56" height="16" rx="3" fill="${NAVY}"/><text x="0" y="14" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700" fill="#fff">FRANCÉS</text></g>
${pilgrim(150, 228, 0.6)}${pilgrim(248, 226, 0.6, -1)}
<g filter="url(#en-soft)" transform="translate(300 262)">
<ellipse cx="0" cy="0" rx="74" ry="26" fill="#c08a52" stroke="#8f6232" stroke-width="2"/>
<ellipse cx="0" cy="-3" rx="66" ry="21" fill="#d4a06a"/>
${[[-42, -4, 11, 8], [-22, 4, 10, 7], [-6, -8, 12, 8], [12, 2, 11, 7], [30, -6, 10, 7], [46, 2, 9, 6], [-14, -16, 9, 6], [16, -15, 10, 6], [0, 7, 10, 6], [-32, -14, 9, 6], [36, -15, 9, 6]].map(([x, y, rx, ry]) => `<g transform="translate(${x} ${y}) rotate(${(x * 7) % 40})"><ellipse rx="${rx}" ry="${ry}" fill="#f6ece4" stroke="#7d2f45" stroke-width="3"/><ellipse rx="${rx * 0.45}" ry="${ry * 0.4}" fill="#efdcd0"/></g>`).join("")}
${Array.from({ length: 46 }, (_, i) => `<circle cx="${-52 + ((i * 37) % 106)}" cy="${-19 + ((i * 13) % 28)}" r="1.6" fill="#c0392b"/>`).join("")}
<path d="M-40 -12 q20 -6 40 0" stroke="#fff" stroke-width="2" opacity="0.4" fill="none"/>
</g>
${tree(26, 186, 0.9)}${tree(378, 176, 0.9, "#5a9e5c")}`,
);

/* 09 Ribadiso */
S.ribadiso = frame(
  "rb",
  `<path d="M0 214 C100 206 200 220 300 210 S380 208 400 210 V300 H0Z" fill="#9cc9e6"/>
<path d="M30 236 C120 230 240 244 380 234" stroke="#c9e6f5" stroke-width="4" fill="none"/>
<g filter="url(#rb-soft)">
<path d="M40 178 H260 V194 H40Z" fill="#d1c4a8" stroke="#a5977d" stroke-width="2"/>
<path d="M50 194 v34 h18 v-10 a32 32 0 0 1 64 0 v10 h18 v-10 a30 30 0 0 1 60 0 v10 h40 v-34Z" fill="#c8b998" stroke="#a5977d" stroke-width="2"/>
<path d="M40 178 C80 170 220 170 260 178" stroke="#a5977d" stroke-width="3" fill="none"/>
</g>
<g filter="url(#rb-soft)" transform="translate(300 120)">
<rect x="-30" y="20" width="84" height="70" fill="#e2d8c2" stroke="#a5977d" stroke-width="2"/>
<path d="M-38 22 L12 -10 L62 22Z" fill="#8f8a80" stroke="#6f6a60" stroke-width="2"/>
<rect x="-14" y="40" width="14" height="16" fill="#6f5c40"/><rect x="22" y="40" width="14" height="16" fill="#6f5c40"/>
<path d="M4 90 v-22 a8 8 0 0 1 16 0 v22" fill="#6f5c40"/>
</g>
${tree(30, 176, 1)}${tree(372, 140, 0.8, "#5a9e5c")}
${pilgrim(150, 176, 0.55)}`,
  { hills: true },
);

/* 10 El sello — credential */
S.sello = frame(
  "se",
  `<rect x="0" y="0" width="400" height="300" fill="#f4ecd8"/>
<path d="M0 220 H400 V300 H0Z" fill="#d9c7a3"/>
<g filter="url(#se-soft)">
${[0, 1, 2, 3].map((i) => `<path d="M${46 + i * 78} ${70 + (i % 2) * 8} L${124 + i * 78} ${70 + ((i + 1) % 2) * 8} L${124 + i * 78} ${236 + ((i + 1) % 2) * 8} L${46 + i * 78} ${236 + (i % 2) * 8}Z" fill="${i % 2 ? "#fbf7ef" : "#fffdf8"}" stroke="#d6cbb4" stroke-width="1.5"/>`).join("")}
</g>
${[
  [84, 110, NAVY, 0],
  [86, 186, "#b8433a", 1],
  [160, 116, "#2f8f4e", 2],
  [166, 196, NAVY, 3],
  [240, 112, "#7b4ea8", 0],
  [318, 120, "#b8433a", 2],
  [242, 190, "#d99a00", 1],
].map(([x, y, c, k]) => `<g transform="translate(${x} ${y}) rotate(${(Number(k) - 1.5) * 9})" opacity="0.85"><circle r="26" fill="none" stroke="${c}" stroke-width="3"/><circle r="20" fill="none" stroke="${c}" stroke-width="1.2"/>${Number(k) % 2 ? `<path d="M-10 4 h14 l-5 -5 m5 5 l-5 5" stroke="${c}" stroke-width="3" fill="none"/>` : `<g transform="scale(0.7)">${shell(0, -2, 16, "none", String(c), 2)}</g>`}</g>`).join("")}
<g filter="url(#se-soft)" transform="translate(326 214) rotate(-20)">
<rect x="-14" y="-60" width="28" height="44" rx="12" fill="#8a6440"/>
<rect x="-26" y="-18" width="52" height="16" rx="4" fill="#6f4f32"/>
<rect x="-24" y="-2" width="48" height="8" rx="2" fill="${NAVY}"/>
</g>`,
  { hills: false, sun: null },
);

/* 11 La última etapa — eucalyptus path */
S["ultima-etapa"] = frame(
  "ue",
  `${trail("M120 300 C160 250 190 210 210 170", 40)}
${[[40, 260, 170], [86, 250, 190], [300, 252, 200], [350, 262, 176], [140, 214, 120], [270, 212, 128], [370, 220, 130], [20, 210, 110]].map(([x, y, h]) => eucalyptus(x, y, h)).join("")}
${pilgrim(196, 214, 0.75)}
${pilgrim(214, 196, 0.55)}`,
  { sky: ["#ffe9b8", "#fff8e6"], sun: { x: 212, y: 120, r: 30 } },
);

/* 12 Monte do Gozo */
S["monte-do-gozo"] = frame(
  "mg",
  `<g transform="translate(296 128)" fill="#9fb2c9">
<rect x="-26" y="0" width="12" height="40"/><path d="M-28 0 l8 -16 l8 16z"/>
<rect x="14" y="0" width="12" height="40"/><path d="M12 0 l8 -16 l8 16z"/>
<rect x="-14" y="16" width="28" height="24"/>
</g>
<path d="M0 230 C70 150 180 140 260 200 S360 230 400 226 V300 H0Z" fill="#8cc07a"/>
<path d="M0 262 C120 240 260 252 400 246 V300 H0Z" fill="#6ea862"/>
${pilgrim(118, 170, 0.8)}${pilgrim(150, 176, 0.72)}
${tree(34, 214, 0.9)}`,
  { sky: ["#d3e6f7", "#fff1cf"], sun: { x: 330, y: 70, r: 26 } },
);

/* 13 La llegada — Obradoiro */
S.llegada = frame(
  "ll",
  `<g filter="url(#ll-soft)" transform="translate(200 40)">
<rect x="-70" y="70" width="140" height="150" fill="#efe4cc" stroke="#b6a684" stroke-width="2.5"/>
<rect x="-118" y="40" width="46" height="180" fill="#f2e8d2" stroke="#b6a684" stroke-width="2.5"/>
<rect x="72" y="40" width="46" height="180" fill="#f2e8d2" stroke="#b6a684" stroke-width="2.5"/>
<path d="M-118 40 L-108 0 L-82 0 L-72 40Z M72 40 L82 0 L108 0 L118 40Z" fill="#e6d8b8" stroke="#b6a684" stroke-width="2"/>
<path d="M-102 0 L-95 -26 L-88 0Z M88 0 L95 -26 L102 0Z" fill="#c9b68f" stroke="#b6a684"/>
<circle cx="-95" cy="-30" r="4" fill="#b6a684"/><circle cx="95" cy="-30" r="4" fill="#b6a684"/>
<path d="M-70 70 L0 20 L70 70Z" fill="#e8dcc0" stroke="#b6a684" stroke-width="2.5"/>
<path d="M-10 20 L0 0 L10 20Z" fill="#c9b68f"/>
${[-106, -88, 84, 102].map((x) => `<rect x="${x - 6}" y="70" width="12" height="22" rx="6" fill="#9d8b68" opacity="0.6"/><rect x="${x - 6}" y="120" width="12" height="22" rx="6" fill="#9d8b68" opacity="0.6"/>`).join("")}
<rect x="-40" y="94" width="80" height="40" rx="20" fill="#9d8b68" opacity="0.5"/>
<path d="M-24 220 V170 a24 24 0 0 1 48 0 V220Z" fill="#7a6a4f"/>
<path d="M-130 220 H130 V230 H-130Z" fill="#d8cbb0"/>
</g>
<path d="M0 252 H400 V300 H0Z" fill="#d8cdb6"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} 252 L${i * 50 - 40} 300" stroke="#c4b89f" stroke-width="2"/>`).join("")}
<path d="M0 274 H400" stroke="#c4b89f" stroke-width="2"/>
<g transform="translate(200 276)"><circle r="14" fill="#c4b89f"/>${shell(0, -1, 9, SUN, "#8f7f60", 1.2)}</g>
${pilgrim(84, 282, 0.7)}${pilgrim(322, 280, 0.68, -1)}${pilgrim(280, 290, 0.6, -1)}`,
  { hills: false, sun: null, sky: ["#cfe3f5", "#fdf3dc"] },
);

/* 14 La concha dorada — bonus */
S.concha = frame(
  "co",
  `<rect width="400" height="300" fill="${NAVY}"/>
${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return `<path d="M200 150 L${(200 + 260 * Math.cos(a)).toFixed(1)} ${(150 + 260 * Math.sin(a)).toFixed(1)} L${(200 + 260 * Math.cos(a + 0.12)).toFixed(1)} ${(150 + 260 * Math.sin(a + 0.12)).toFixed(1)}Z" fill="#FFCD00" opacity="0.08"/>`; }).join("")}
<circle cx="200" cy="150" r="96" fill="none" stroke="${SUN}" stroke-width="2" stroke-dasharray="4 7" opacity="0.6"/>
<g filter="url(#co-soft)">${shell(200, 142, 78, "url(#co-gold)", "#8a5a00", 3, -18)}</g>
${[[70, 70], [330, 80], [96, 230], [316, 226], [200, 36]].map(([x, y], i) => `<path d="M${x} ${y - 10} L${x + 3} ${y - 3} L${x + 10} ${y} L${x + 3} ${y + 3} L${x} ${y + 10} L${x - 3} ${y + 3} L${x - 10} ${y} L${x - 3} ${y - 3}Z" fill="#FFE48A" opacity="${0.6 + (i % 2) * 0.3}"/>`).join("")}`,
  { hills: false, sun: null, sky: [NAVY, NAVY] },
);

for (const [name, svg] of Object.entries(S)) fs.writeFileSync(path.join(OUT, `${name}.svg`), svg.replace(/\n+/g, "\n"));
console.log(`Generated ${Object.keys(S).length} illustrations in ${OUT}`);
