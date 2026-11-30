import fs from "node:fs";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth/session";
import { uploadsDir } from "@/lib/admin/uploads";

export const dynamic = "force-dynamic";

// Serves images uploaded from the backoffice (stored outside /public so they survive rebuilds).
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await getCurrentUser())) return new Response("Unauthorized", { status: 401 });
  const { file } = await params;
  if (!/^[a-z0-9-]+\.webp$/i.test(file)) return new Response("Not found", { status: 404 });
  const full = path.join(uploadsDir(), file);
  if (!fs.existsSync(full)) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(full), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=31536000, immutable" },
  });
}
