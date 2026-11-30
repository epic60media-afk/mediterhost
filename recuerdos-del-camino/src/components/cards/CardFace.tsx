/* Presentational memory card. No hooks: usable from server and client components. */
export type CardFaceProps = {
  number: number;
  total: number;
  title: string;
  placeName: string;
  illustration: string;
  rarity: "common" | "special" | "legendary";
  rarityLabel: string;
  categoryLabel: string;
  locked: boolean;
  size?: "sm" | "md" | "lg";
  footer?: React.ReactNode;
};

const rarityRing: Record<CardFaceProps["rarity"], string> = {
  common: "border-navy-100",
  special: "border-navy",
  legendary: "border-sun-600",
};

export function RarityStars({ rarity, className = "" }: { rarity: CardFaceProps["rarity"]; className?: string }) {
  const n = rarity === "legendary" ? 3 : rarity === "special" ? 2 : 1;
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width="12" height="12">
          <path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8L12 3.5Z" fill={i < n ? "#FFCD00" : "#d6dce5"} stroke={i < n ? "#b38f00" : "none"} strokeWidth="1" />
        </svg>
      ))}
    </span>
  );
}

export function CardFace(p: CardFaceProps) {
  const big = p.size === "lg";
  const sm = p.size === "sm";
  return (
    <div
      className={`relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border-2 bg-white ${rarityRing[p.rarity]} ${
        p.rarity === "legendary" && !p.locked ? "shadow-[0_0_0_3px_#fff5cc,var(--shadow-soft)]" : "shadow-[var(--shadow-soft)]"
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3 pt-2.5">
        <span className={`rounded-full px-2 py-0.5 font-display font-extrabold ${sm ? "text-[10px]" : "text-[11px]"} ${p.locked ? "bg-navy-100 text-navy-500" : "bg-sun text-navy"}`}>
          {String(p.number).padStart(2, "0")}/{p.total}
        </span>
        <span className="flex items-center gap-1" title={p.rarityLabel}>
          <span className="sr-only">{p.rarityLabel}</span>
          <RarityStars rarity={p.rarity} />
        </span>
      </div>
      <div className="relative mx-3 mt-2 aspect-[4/3] overflow-hidden rounded-xl bg-navy-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/illustrations/${p.illustration}.svg`} alt="" className={`h-full w-full object-cover ${p.locked ? "locked-art" : ""}`} loading="lazy" decoding="async" />
        {p.locked && (
          <span className="absolute inset-0 grid place-items-center">
            <span className={`grid place-items-center rounded-full bg-white/90 text-navy-500 shadow ${big ? "h-14 w-14" : "h-10 w-10"}`}>
              <svg viewBox="0 0 24 24" width={big ? 26 : 20} height={big ? 26 : 20} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6.5 10.5V8a5.5 5.5 0 0 1 11 0v2.5M5 10.5h14v10H5v-10Zm7 4v2.5" />
              </svg>
            </span>
          </span>
        )}
        {!p.locked && (
          <span className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-moss text-white shadow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col px-3 pb-3 pt-2 ${big ? "gap-1" : ""}`}>
        <p className={`font-semibold uppercase tracking-wide ${sm ? "text-[9.5px]" : "text-[10.5px]"} ${p.locked ? "text-navy-300" : "text-navy-500"}`}>{p.categoryLabel}</p>
        <h3 className={`font-display font-extrabold leading-tight ${big ? "text-2xl" : sm ? "text-[13px]" : "text-[15px]"} ${p.locked ? "text-navy-500" : "text-navy"}`}>{p.title}</h3>
        <p className={`mt-auto flex items-center gap-1 pt-1 font-semibold ${sm ? "text-[11px]" : "text-xs"} ${p.locked ? "text-navy-300" : "text-navy-700"}`}>
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Zm0-8.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /></svg>
          <span className="truncate">{p.placeName}</span>
        </p>
        {p.footer}
      </div>
    </div>
  );
}
