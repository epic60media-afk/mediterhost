/**
 * Converts photos downloaded from Wikimedia Commons into optimised WebP
 * (max 1280 px, ≤ ~200 KB) and writes src/content/photos.json for the seed.
 * Usage: npm run photos -- <folder with photos.json + <key>.jpg>
 */
import fs from "node:fs";
import path from "node:path";
import sharp, { type OutputInfo } from "sharp";

const CAPTIONS: Record<string, { es: string; en: string; gl: string }> = {
  "mochila-1": { es: "Rúa do Peregrino a la entrada de Sarria, junto al mojón del km 112", en: "Rúa do Peregrino as you enter Sarria, by the km 112 marker", gl: "Rúa do Peregrino á entrada de Sarria, xunto ao marco do km 112" },
  "mochila-2": { es: "Torre de la antigua fortaleza de Sarria", en: "Tower of Sarria's old fortress", gl: "Torre da antiga fortaleza de Sarria" },
  "mojon-1": { es: "Mojón del Camino Francés en Gonzar: aún faltan 85,393 km", en: "A French Way waymarker in Gonzar: still 85.393 km to go", gl: "Marco do Camiño Francés en Gonzar: aínda faltan 85,393 km" },
  "puente-1": { es: "Puente de Portomarín sobre el río Miño", en: "Portomarín bridge over the river Miño", gl: "Ponte de Portomarín sobre o río Miño" },
  "puente-2": { es: "Los puentes de Portomarín sobre el Miño (imagen de archivo)", en: "Portomarín's bridges over the Miño (archive image)", gl: "As pontes de Portomarín sobre o Miño (imaxe de arquivo)" },
  "sannicolas-1": { es: "Iglesia-fortaleza de San Nicolás, en Portomarín", en: "The fortress-church of San Nicolás in Portomarín", gl: "Igrexa-fortaleza de San Nicolao, en Portomarín" },
  "sannicolas-2": { es: "San Nicolás fue trasladada piedra a piedra en 1962", en: "San Nicolás was moved stone by stone in 1962", gl: "San Nicolao foi trasladada pedra a pedra en 1962" },
  "castro-1": { es: "Muralla y viviendas excavadas del castro de Castromaior", en: "Wall and excavated dwellings of the Castromaior hillfort", gl: "Muralla e vivendas escavadas do castro de Castromaior" },
  "flecha-1": { es: "Flecha amarilla del Camino en Palas de Rei", en: "A yellow Camino arrow in Palas de Rei", gl: "Frecha amarela do Camiño en Palas de Rei" },
  "leboreiro-1": { es: "La Virgen del tímpano de Santa María de Leboreiro", en: "The Virgin on the tympanum of Santa María de Leboreiro", gl: "A Virxe do tímpano de Santa María do Leboreiro" },
  "leboreiro-2": { es: "Iglesia de Santa María de Leboreiro", en: "Church of Santa María de Leboreiro", gl: "Igrexa de Santa María do Leboreiro" },
  "encuentro-1": { es: "Pulpo á feira", en: "Pulpo á feira, Galician-style octopus", gl: "Polbo á feira" },
  "encuentro-2": { es: "Cruceiro de Melide, junto a la capilla de San Roque", en: "Melide's stone cross, by the chapel of San Roque", gl: "Cruceiro de Melide, xunto á capela de San Roque" },
  "ribadiso-1": { es: "Puente medieval de Ribadiso sobre el río Iso", en: "The medieval bridge of Ribadiso over the river Iso", gl: "Ponte medieval de Ribadiso sobre o río Iso" },
  "sello-1": { es: "Credencial del peregrino con algunos sellos (recorte)", en: "A pilgrim's credential with some stamps (cropped)", gl: "Credencial do peregrino con algúns selos (recorte)" },
  "sello-2": { es: "Homenaje a las queseras de la comarca, en la Praza Maior de Arzúa (escultura de Fernando García Blanco, 1984)", en: "Tribute to the area's women cheesemakers in Arzúa's Praza Maior (sculpture by Fernando García Blanco, 1984)", gl: "Homenaxe ás queixeiras da comarca, na Praza Maior de Arzúa (escultura de Fernando García Blanco, 1984)" },
  "ultima-1": { es: "Bosque de eucaliptos poco antes de Lavacolla", en: "Eucalyptus wood shortly before Lavacolla", gl: "Bosque de eucaliptos pouco antes da Lavacolla" },
  "ultima-2": { es: "Mojón en Sabugueira: solo faltan 10,140 km (recorte)", en: "Waymarker in Sabugueira: only 10.140 km to go (cropped)", gl: "Marco en Sabugueira: só faltan 10,140 km (recorte)" },
  "gozo-1": { es: "Desde el Monte do Gozo ya se ven las torres de la catedral", en: "From the Monte do Gozo the cathedral towers come into view", gl: "Desde o Monte do Gozo xa se ven as torres da catedral" },
  "llegada-1": { es: "Peregrinos descansando ante la catedral, en el Obradoiro", en: "Pilgrims resting in front of the cathedral in the Obradoiro", gl: "Peregrinos descansando ante a catedral, no Obradoiro" },
  "llegada-2": { es: "Fachada de la catedral y Praza do Obradoiro", en: "The cathedral façade and the Praza do Obradoiro", gl: "Fachada da catedral e Praza do Obradoiro" },
  "concha-1": { es: "Concha de vieira (Pecten maximus)", en: "Scallop shell (Pecten maximus)", gl: "Cuncha de vieira (Pecten maximus)" },
};

/** Crops (fractions of the source) used to leave out commercial signs or logos. */
const CROPS: Record<string, { x: number; y: number; w: number; h: number }> = {
  "ultima-2": { x: 0.04, y: 0.27, w: 0.5, h: 0.73 },
  "sello-1": { x: 0.02, y: 0.135, w: 0.96, h: 0.385 },
};

type Raw = { key: string; memory: string; license: string; licenseUrl: string; author: string; sourceUrl: string };

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("Usage: npm run photos -- <download folder>");
  const raw: Raw[] = JSON.parse(fs.readFileSync(path.join(dir, "photos.json"), "utf8"));
  const outDir = path.resolve(__dirname, "../public/photos");
  fs.mkdirSync(outDir, { recursive: true });
  const out = [];
  for (const r of raw) {
    let input = fs.readFileSync(path.join(dir, `${r.key}.jpg`));
    const crop = CROPS[r.key];
    if (crop) {
      const m = await sharp(input).rotate().metadata();
      const W = m.width!;
      const H = m.height!;
      input = await sharp(input)
        .rotate()
        .extract({ left: Math.round(crop.x * W), top: Math.round(crop.y * H), width: Math.round(crop.w * W), height: Math.round(crop.h * H) })
        .jpeg({ quality: 95 })
        .toBuffer();
    }
    let q = 78;
    let size = 1280;
    let res: { data: Buffer; info: OutputInfo };
    do {
      res = await sharp(input).rotate().resize({ width: size, height: size, fit: "inside", withoutEnlargement: true }).webp({ quality: q, effort: 6 }).toBuffer({ resolveWithObject: true });
      if (q > 46) q -= 6;
      else size -= 120;
    } while (res.data.length > 200 * 1024 && size > 600);
    const file = `${r.key}.webp`;
    fs.writeFileSync(path.join(outDir, file), res.data);
    out.push({
      key: r.key,
      memory: r.memory,
      file,
      width: res.info.width,
      height: res.info.height,
      author: r.author.replace(/\s+/g, " ").trim(),
      license: r.license,
      licenseUrl: r.licenseUrl.replace(/^http:/, "https:"),
      sourceUrl: r.sourceUrl,
      caption: CAPTIONS[r.key] ?? { es: "", en: "", gl: "" },
    });
    console.log(`${file}  ${res.info.width}x${res.info.height}  ${(res.data.length / 1024).toFixed(0)} KB`);
  }
  fs.writeFileSync(path.resolve(__dirname, "../src/content/photos.json"), JSON.stringify(out, null, 2) + "\n");
}
main();
