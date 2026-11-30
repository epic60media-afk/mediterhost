import { NextResponse } from "next/server";
import { getCurrentUser, canUseDemo } from "@/lib/auth/session";
import { applyScenario, resetDemo, SCENARIOS, type Scenario } from "@/lib/demo/scenarios";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  // When DEMO_MODE_ENABLED=false this endpoint simply does not exist.
  if (!user || !canUseDemo(user)) return NextResponse.json({ status: "error" }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { action?: string; scenario?: string };
  if (body.action === "reset") {
    resetDemo(user.id);
    return NextResponse.json({ status: "ok" });
  }
  if (body.action === "scenario" && SCENARIOS.includes(body.scenario as Scenario)) {
    applyScenario(user.id, body.scenario as Scenario);
    return NextResponse.json({ status: "ok" });
  }
  return NextResponse.json({ status: "error" }, { status: 400 });
}
