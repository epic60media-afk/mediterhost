"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { CaminoMap, type MapLocality, type MapMemory } from "@/components/map/CaminoMap";
import { MemoryList, type ListMemory } from "./MemoryList";
import { Icon } from "@/components/Icon";
import { useGeo } from "@/components/geo/GeoProvider";

export function CaminoExplorer({
  mapMemories,
  listMemories,
  localities,
  nextSlug,
  ownedLocationCount,
}: {
  mapMemories: MapMemory[];
  listMemories: ListMemory[];
  localities: MapLocality[];
  nextSlug: string | null;
  ownedLocationCount: number;
}) {
  const t = useTranslations("home");
  const [tab, setTab] = useState<"map" | "list">("map");
  const { position } = useGeo();
  return (
    <div>
      <div role="tablist" aria-label={t("sectionTitle")} className="mb-4 grid grid-cols-2 rounded-full bg-navy-50 p-1 lg:hidden">
        {(["map", "list"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            type="button"
            id={`tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`panel-${k}`}
            onClick={() => setTab(k)}
            className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-extrabold transition-colors ${tab === k ? "bg-navy text-white" : "text-navy-700"}`}
          >
            <Icon name={k === "map" ? "map" : "list"} size={18} />
            {k === "map" ? t("mapTab") : t("listTab")}
          </button>
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        <div id="panel-map" role="tabpanel" aria-labelledby="tab-map" className={`${tab === "map" ? "block" : "hidden"} lg:block`}>
          <div className="lg:sticky lg:top-20">
            <CaminoMap memories={mapMemories} localities={localities} nextSlug={nextSlug} />
            {!position && <p className="mt-2 text-center text-xs text-navy-500">{t("locationHint")}</p>}
          </div>
        </div>
        <div id="panel-list" role="tabpanel" aria-labelledby="tab-list" className={`${tab === "list" ? "block" : "hidden"} lg:block`}>
          <MemoryList memories={listMemories} nextSlug={nextSlug} ownedCount={ownedLocationCount} />
        </div>
      </div>
    </div>
  );
}
