import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp, { type OutputInfo } from "sharp";

export function uploadsDir(): string {
  const dir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.UPLOADS_DIR ?? "./data/uploads");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** Optimises any uploaded image to WebP (max 1600 px, ~200 KB target). */
export async function saveOptimizedImage(file: File): Promise<{ src: string; width: number; height: number }> {
  if (!file || file.size === 0) throw new Error("empty");
  if (file.size > 25 * 1024 * 1024) throw new Error("too_big");
  const input = Buffer.from(await file.arrayBuffer());
  const name = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}.webp`;
  let quality = 80;
  let out: { data: Buffer; info: OutputInfo };
  do {
    out = await sharp(input, { failOn: "error" })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer({ resolveWithObject: true });
    quality -= 10;
  } while (out.data.length > 220 * 1024 && quality >= 40);
  fs.writeFileSync(path.join(uploadsDir(), name), out.data);
  return { src: `/uploads/${name}`, width: out.info.width, height: out.info.height };
}
