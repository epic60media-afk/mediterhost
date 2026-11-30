"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useGeo, type Simulation } from "@/components/geo/GeoProvider";
import { DEMO_OPEN_EVENT } from "@/components/shell/LogoLink";
import { Icon } from "@/components/Icon";

const SCENARIOS = ["start", "first_stages", "halfway", "almost", "complete"] as const;

export function DemoPanel() {
  const t = useTranslations("demo");
  const { demoTargets, simulation, setSimulation } = useGeo();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(DEMO_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(DEMO_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const call = (payload: object, done: string) =>
    start(async () => {
      const r = await fetch("/api/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      setMsg(r.ok ? done : "Error");
      router.refresh();
    });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`grid h-7 w-7 place-items-center rounded-full ${simulation !== "off" ? "text-sun-600" : "text-navy-300"} hover:text-navy`}
        aria-label={t("open")}
        title={t("open")}
        data-testid="demo-open"
      >
        <Icon name="play" size={14} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="demo-title">
          <button type="button" aria-label={t("open")} className="absolute inset-0 bg-navy/40" onClick={() => setOpen(false)} tabIndex={-1} />
          <div className="panel-in absolute inset-y-0 right-0 flex w-[min(92vw,380px)] flex-col overflow-y-auto bg-white p-5 text-left text-sm text-navy shadow-[var(--shadow-lift)]">
            <div className="flex items-start justify-between">
              <div>
                <h2 id="demo-title" className="font-display text-lg font-extrabold">{t("title")}</h2>
                <p className="text-xs text-navy-500">{t("subtitle")}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-navy-50" aria-label="×">
                <Icon name="close" />
              </button>
            </div>

            <label htmlFor="demo-sim" className="mt-5 block font-bold">{t("simulatedLocation")}</label>
            <select
              id="demo-sim"
              data-testid="demo-location"
              value={simulation}
              onChange={(e) => setSimulation(e.target.value as Simulation)}
              className="mt-1.5 w-full rounded-xl border border-navy-300 bg-white px-3 py-2.5"
            >
              <option value="off">{t("realGps")}</option>
              {demoTargets.map((d) => (
                <option key={d.slug} value={`memory:${d.slug}`}>
                  {d.place} · {d.title}
                </option>
              ))}
              <option value="fair_signal">{t("fairSignal")}</option>
              <option value="poor_signal">{t("poorSignal")}</option>
              <option value="off_route">{t("offRoute")}</option>
            </select>

            <h3 className="mt-6 font-bold">{t("scenarios")}</h3>
            <div className="mt-2 grid gap-2">
              {SCENARIOS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={pending}
                  data-testid={`demo-scenario-${s}`}
                  onClick={() => call({ action: "scenario", scenario: s }, t("applied"))}
                  className="rounded-xl border border-navy-100 px-3 py-2.5 text-left font-semibold hover:border-navy hover:bg-navy-50 disabled:opacity-50"
                >
                  {t(`scenario.${s}`)}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={pending}
              data-testid="demo-reset"
              onClick={() => {
                setSimulation("off");
                call({ action: "reset" }, t("resetDone"));
              }}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-navy px-4 py-2.5 font-bold text-white disabled:opacity-50"
            >
              <Icon name="refresh" size={18} /> {t("reset")}
            </button>
            {msg && <p role="status" className="mt-3 text-center text-xs font-bold text-moss">{msg}</p>}
            <p className="mt-auto pt-6 text-xs text-navy-500">{t("note")}</p>
          </div>
        </div>
      )}
    </>
  );
}
