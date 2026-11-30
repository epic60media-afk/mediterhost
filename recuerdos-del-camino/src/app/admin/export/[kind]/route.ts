import { getCurrentUser } from "@/lib/auth/session";
import { exportRows, toCsv } from "@/lib/admin/metrics";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return new Response("Forbidden", { status: 403 });
  const { kind } = await params;
  if (kind !== "collects" && kind !== "attempts" && kind !== "users") return new Response("Not found", { status: 404 });
  const date = new Date().toISOString().slice(0, 10);
  return new Response(toCsv(exportRows(kind)), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="recuerdos-${kind}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
