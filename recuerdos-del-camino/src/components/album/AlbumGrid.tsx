"use client";
import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CardFace } from "@/components/cards/CardFace";

export type AlbumItem = {
  slug: string;
  number: number;
  total: number;
  title: string;
  placeName: string;
  illustration: string;
  rarity: "common" | "special" | "legendary";
  category: "heritage" | "symbols" | "history";
  owned: boolean;
  collectedLabel: string | null;
  teaser: string;
  isDemo: boolean;
};

export function AlbumGrid({ items }: { items: AlbumItem[] }) {
  const t = useTranslations();
  const [filter, setFilter] = useState<"all" | "owned" | "pending">("all");
  const shown = items.filter((i) => filter === "all" || (filter === "owned" ? i.owned : !i.owned));
  return (
    <div>
      <div role="radiogroup" aria-label={t("album.collection")} className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {(["all", "owned", "pending"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={filter === f}
            onClick={() => setFilter(f)}
            className={`flex-none rounded-full px-4 py-2 text-sm font-extrabold ${filter === f ? "bg-navy text-white" : "bg-navy-50 text-navy-700"}`}
          >
            {t(f === "all" ? "album.filterAll" : f === "owned" ? "album.filterOwned" : "album.filterPending")} ·{" "}
            {f === "all" ? items.length : items.filter((i) => (f === "owned" ? i.owned : !i.owned)).length}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4" data-testid="album-grid">
        {shown.map((i) => (
          <li key={i.slug} data-testid={`album-card-${i.slug}`} data-owned={i.owned ? "1" : "0"}>
            <Link href={`/recuerdo/${i.slug}`} className="block h-full rounded-[var(--radius-card)] transition hover:-translate-y-0.5 focus-visible:-translate-y-0.5" aria-label={i.title}>
              <CardFace
                number={i.number}
                total={i.total}
                title={i.title}
                placeName={i.placeName}
                illustration={i.illustration}
                rarity={i.rarity}
                rarityLabel={t(`memory.rarity.${i.rarity}`)}
                categoryLabel={t(`memory.category.${i.category}`)}
                locked={!i.owned}
                size="sm"
                footer={
                  i.owned ? (
                    <p className="mt-1.5 text-[11px] font-bold leading-snug text-moss">
                      {i.collectedLabel}
                      {i.isDemo && <span className="ml-1 rounded bg-navy-50 px-1 text-[9px] uppercase text-navy-500">{t("memory.demoBadge")}</span>}
                    </p>
                  ) : (
                    <p className="mt-1.5 line-clamp-3 text-[11px] leading-snug text-navy-500">{i.teaser}</p>
                  )
                }
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
