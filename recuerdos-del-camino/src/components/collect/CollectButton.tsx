"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { GeoError, formatDistance, useGeo, type Reading } from "@/components/geo/GeoProvider";
import { Icon } from "@/components/Icon";
import { UnlockOverlay, type UnlockCard } from "./UnlockOverlay";

export type CollectTarget = {
  slug: string;
  title: string;
  placeName: string;
  lat: number;
  lon: number;
  illustration: string;
  number: number;
  total: number;
};

type Phase =
  | { k: "idle" }
  | { k: "intro" }
  | { k: "working"; step: "locating" | "refining" | "checking" }
  | { k: "error"; code: string; distanceM?: number; accuracyM?: number; count?: number }
  | { k: "success"; card: UnlockCard; bonus: UnlockCard | null };

const INTRO_KEY = "rdc_geo_intro_seen";

function introSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

export function CollectButton({ memory, size = "lg" }: { memory: CollectTarget; size?: "sm" | "lg" }) {
  const t = useTranslations("collect");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const { read, isDemoActive } = useGeo();
  const [phase, setPhase] = useState<Phase>({ k: "idle" });
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase.k === "intro" || phase.k === "error") dialogRef.current?.focus();
  }, [phase.k]);

  async function post(readings: Reading[]) {
    const res = await fetch("/api/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memorySlug: memory.slug, readings, demo: isDemoActive }),
    });
    if (res.status === 401) return { status: "rejected", reason: "unauthorized" };
    return res.json();
  }

  async function run() {
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* ignore */
    }
    try {
      setPhase({ k: "working", step: "locating" });
      const first = await read(memory, 1);
      setPhase({ k: "working", step: "checking" });
      let data = await post([first]);
      if (data.status === "need_second_reading") {
        setPhase({ k: "working", step: "refining" });
        await new Promise((r) => setTimeout(r, 5000));
        const second = await read(memory, 2);
        setPhase({ k: "working", step: "checking" });
        data = await post([first, second]);
      }
      if (data.status === "ok") {
        setPhase({ k: "success", card: data.card, bonus: data.bonus });
        router.refresh();
        return;
      }
      setPhase({ k: "error", code: data.reason ?? "generic", distanceM: data.distanceM, accuracyM: data.accuracyM, count: data.requiredCount });
    } catch (e) {
      if (e instanceof GeoError) setPhase({ k: "error", code: e.code });
      else setPhase({ k: "error", code: typeof navigator !== "undefined" && !navigator.onLine ? "network" : "generic" });
    }
  }

  function start() {
    if (!introSeen() && !isDemoActive) setPhase({ k: "intro" });
    else void run();
  }

  const close = () => setPhase({ k: "idle" });

  const errorText = (p: Extract<Phase, { k: "error" }>) => {
    switch (p.code) {
      case "out_of_range":
        return t("errors.out_of_range", { distance: formatDistance(p.distanceM ?? 0, locale), place: memory.placeName });
      case "poor_accuracy":
        return t("errors.poor_accuracy", { accuracy: Math.round(p.accuracyM ?? 0) });
      case "requirements":
        return t("errors.requirements", { count: p.count ?? 0 });
      default:
        return t.has(`errors.${p.code}`) ? t(`errors.${p.code}`) : t("errors.generic");
    }
  };

  const busy = phase.k === "working";

  return (
    <>
      <button
        type="button"
        onClick={start}
        disabled={busy}
        data-testid={`collect-${memory.slug}`}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-sun font-display font-extrabold text-navy shadow-[var(--shadow-soft)] transition hover:bg-sun-600 active:scale-[0.99] disabled:opacity-70 ${
          size === "lg" ? "px-6 py-4 text-base sm:text-lg" : "px-4 py-2.5 text-sm"
        }`}
      >
        <Icon name="pin" size={size === "lg" ? 22 : 18} strokeWidth={2.4} />
        {busy ? t(phase.step) : t("button", { place: memory.placeName })}
      </button>

      {(phase.k === "intro" || phase.k === "error" || phase.k === "working") && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-navy/50 p-0 sm:place-items-center sm:p-4" role="presentation">
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="collect-title"
            className="sheet-in w-full max-w-md rounded-t-3xl bg-white p-6 pb-8 text-navy shadow-[var(--shadow-lift)] outline-none sm:rounded-3xl"
          >
            {phase.k === "intro" && (
              <>
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sun-100 text-navy">
                  <Icon name="locate" size={32} />
                </div>
                <h2 id="collect-title" className="mt-4 text-center font-display text-xl font-extrabold">{t("introTitle")}</h2>
                <p className="mt-3 text-center leading-relaxed text-navy-700">{t("introBody", { place: memory.placeName })}</p>
                <button type="button" onClick={() => void run()} className="mt-6 w-full rounded-full bg-sun px-6 py-3.5 font-display font-extrabold text-navy" data-testid="collect-intro-continue">
                  {t("introAllow")}
                </button>
                <button type="button" onClick={close} className="mt-2 w-full rounded-full px-6 py-3 font-bold text-navy-500">
                  {tc("cancel")}
                </button>
              </>
            )}
            {phase.k === "working" && (
              <div className="flex flex-col items-center py-4" aria-live="polite">
                <span className="relative grid h-20 w-20 place-items-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-sun/40" />
                  <span className="relative grid h-16 w-16 place-items-center rounded-full bg-navy text-sun">
                    <Icon name={phase.step === "refining" ? "signal" : "locate"} size={30} />
                  </span>
                </span>
                <p id="collect-title" className="mt-5 font-display text-lg font-bold">{t(phase.step)}</p>
              </div>
            )}
            {phase.k === "error" && (
              <>
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-navy-50 text-navy">
                  <Icon name={phase.code === "out_of_range" ? "map" : phase.code === "poor_accuracy" ? "signal" : phase.code.startsWith("already") ? "check" : "info"} size={30} />
                </div>
                <h2 id="collect-title" className="mt-4 text-center font-display text-xl font-extrabold">{t("errorTitle")}</h2>
                <p className="mt-3 text-center font-semibold leading-relaxed" data-testid="collect-error">{errorText(phase)}</p>
                {phase.code === "permission_denied" && (
                  <div className="mt-4 space-y-2 rounded-2xl bg-navy-50 p-4 text-sm leading-relaxed text-navy-700">
                    <p>{t("errors.permission_ios")}</p>
                    <p>{t("errors.permission_android")}</p>
                  </div>
                )}
                <div className="mt-6 grid gap-2">
                  {!phase.code.startsWith("already") && phase.code !== "inactive" && phase.code !== "expired" && (
                    <button type="button" onClick={() => void run()} className="w-full rounded-full bg-sun px-6 py-3.5 font-display font-extrabold text-navy">
                      {t("tryAgain")}
                    </button>
                  )}
                  <button type="button" onClick={close} className="w-full rounded-full border border-navy-100 px-6 py-3 font-bold">
                    {tc("close")}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {phase.k === "success" && <UnlockOverlay card={phase.card} bonus={phase.bonus} onClose={close} />}
    </>
  );
}
