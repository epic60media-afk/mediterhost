import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getCurrentUser, canUseDemo } from "@/lib/auth/session";
import { collect } from "@/lib/collect/service";
import { getDb, schema } from "@/db";
import { cookies } from "next/headers";
import { cardInfo } from "@/lib/data/catalog";
import { defaultLocale, isLocale, LOCALE_COOKIE } from "@/i18n/config";

export const dynamic = "force-dynamic";

type Body = { memorySlug?: unknown; readings?: unknown; demo?: unknown };

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ status: "error", reason: "unauthorized" }, { status: 401 });

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ status: "error", reason: "bad_request" }, { status: 400 });
  }
  if (typeof body.memorySlug !== "string" || !Array.isArray(body.readings) || body.readings.length > 3) {
    return NextResponse.json({ status: "error", reason: "bad_request" }, { status: 400 });
  }
  const memory = getDb().select().from(schema.memories).where(eq(schema.memories.slug, body.memorySlug)).get();
  if (!memory) return NextResponse.json({ status: "error", reason: "not_found" }, { status: 404 });

  // Demo flag is only honoured for users allowed to run demos while demo mode is enabled.
  const demo = body.demo === true && canUseDemo(user);

  const readings = (body.readings as Record<string, unknown>[]).map((r) => ({
    lat: Number(r?.lat),
    lon: Number(r?.lon),
    accuracy: Number(r?.accuracy),
    timestamp: Number(r?.timestamp) || undefined,
  }));

  const outcome = collect({ userId: user.id, memoryId: memory.id, readings, demo });
  // Readings go out of scope here: they are never persisted or logged.
  if (outcome.status === "ok") {
    const c = (await cookies()).get(LOCALE_COOKIE)?.value;
    const locale = isLocale(c) ? c : defaultLocale;
    return NextResponse.json({
      status: "ok",
      card: cardInfo(outcome.memoryId, locale),
      bonus: outcome.bonusMemoryId ? cardInfo(outcome.bonusMemoryId, locale) : null,
      accuracyBand: outcome.accuracyBand,
    });
  }
  return NextResponse.json(outcome);
}
