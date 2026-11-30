"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CardFace } from "@/components/cards/CardFace";

export type UnlockCard = {
  slug: string;
  number: number;
  total: number;
  title: string;
  placeName: string;
  illustration: string;
  rarity: "common" | "special" | "legendary";
  category: "heritage" | "symbols" | "history";
};

function Confetti({ seed }: { seed: number }) {
  const pieces = useMemo(() => {
    // Deterministic pseudo-random values (pure: same seed → same burst).
    const r = (i: number, k: number) => {
      const x = Math.sin(seed * 12.9898 + i * 78.233 + k * 37.719) * 43758.5453;
      return x - Math.floor(x);
    };
    const colors = ["#FFCD00", "#002453", "#FFE066", "#4d6687", "#ffffff"];
    return Array.from({ length: 46 }, (_, i) => ({
      dx: `${(r(i, 1) - 0.5) * 760}px`,
      dy: `${-120 + r(i, 2) * 620}px`,
      rot: `${(r(i, 3) - 0.5) * 900}deg`,
      color: colors[i % colors.length],
      delay: `${r(i, 4) * 180}ms`,
      w: 6 + r(i, 5) * 6,
    }));
  }, [seed]);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{ background: p.color, width: p.w, animationDelay: p.delay, ["--dx" as string]: p.dx, ["--dy" as string]: p.dy, ["--rot" as string]: p.rot, boxShadow: p.color === "#ffffff" ? "0 0 0 1px #e6eaf0" : undefined }}
        />
      ))}
    </div>
  );
}

export function UnlockOverlay({ card, bonus, onClose }: { card: UnlockCard; bonus: UnlockCard | null; onClose: () => void }) {
  const t = useTranslations();
  const [showing, setShowing] = useState<UnlockCard>(card);
  const [flipped, setFlipped] = useState(false);
  const isBonus = showing !== card;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the reveal for each card shown
    setFlipped(false);
    const id = setTimeout(() => setFlipped(true), 650);
    ref.current?.focus();
    return () => clearTimeout(id);
  }, [showing]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const face = (locked: boolean) => (
    <CardFace
      number={showing.number}
      total={showing.total}
      title={showing.title}
      placeName={showing.placeName}
      illustration={showing.illustration}
      rarity={showing.rarity}
      rarityLabel={t(`memory.rarity.${showing.rarity}`)}
      categoryLabel={t(`memory.category.${showing.category}`)}
      locked={locked}
      size="lg"
    />
  );

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-navy/85 p-5 backdrop-blur-sm" role="presentation">
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="unlock-title" className="relative flex w-full max-w-sm flex-col items-center outline-none" data-testid="unlock-overlay">
        {flipped && <Confetti seed={showing.number * 97 + (isBonus ? 7 : 1)} />}
        <p id="unlock-title" className="fade-up text-center font-display text-2xl font-extrabold text-sun" aria-live="assertive">
          {isBonus ? t("collect.bonusTitle") : t("collect.successTitle")}
        </p>
        <div className="flip-scene mt-5 w-[min(72vw,280px)]">
          <div className={`flip-card relative aspect-[3/4.1] ${flipped ? "flipped" : ""}`}>
            <div className="flip-face absolute inset-0">{face(true)}</div>
            <div className="flip-face flip-back absolute inset-0">{face(false)}</div>
          </div>
        </div>
        <p className="fade-up mt-5 text-center font-semibold text-white" style={{ animationDelay: "900ms" }}>
          {isBonus ? t("collect.bonusBody", { count: 5 }) : t("collect.successBody", { title: showing.title })}
        </p>
        <div className="fade-up mt-6 grid w-full gap-2" style={{ animationDelay: "1000ms" }}>
          {bonus && !isBonus ? (
            <button type="button" onClick={() => setShowing(bonus)} className="rounded-full bg-sun px-6 py-3.5 font-display font-extrabold text-navy">
              {t("common.continue")}
            </button>
          ) : (
            <Link href={`/recuerdo/${showing.slug}`} onClick={onClose} className="rounded-full bg-sun px-6 py-3.5 text-center font-display font-extrabold text-navy">
              {t("collect.viewMemory")}
            </Link>
          )}
          <Link href="/mi-camino" onClick={onClose} className="rounded-full border border-white/40 px-6 py-3 text-center font-bold text-white">
            {t("collect.goAlbum")}
          </Link>
          <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-semibold text-white/70">
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
