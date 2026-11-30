import type { BadgeKey } from "@/lib/collection/progress";

const COLORS: Record<BadgeKey, string> = {
  golden_shell: "#FFCD00",
  cat_heritage: "#c98d4a",
  cat_symbols: "#FFCD00",
  cat_history: "#7d9bc4",
  complete_pilgrim: "#FFCD00",
};

/** Round medal artwork for each reward. Grey when not earned yet. */
export function BadgeIcon({ badge, earned, size = 64 }: { badge: BadgeKey; earned: boolean; size?: number }) {
  const c = earned ? COLORS[badge] : "#d6dce5";
  const ink = earned ? "#002453" : "#8a96a8";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={earned ? "#002453" : "#eef1f5"} />
      <circle cx="32" cy="32" r="25" fill={c} />
      <circle cx="32" cy="32" r="21" fill="none" stroke={ink} strokeWidth="1.2" strokeDasharray="2 2.5" opacity="0.6" />
      {badge === "golden_shell" && (
        <g fill={ink}>
          <path d="M32 44 20 28c2-6 6.6-9 12-9s10 3 12 9L32 44Z" opacity="0.9" />
          <path d="M32 44V22M32 44l-6-20M32 44l6-20M32 44l-10-15M32 44l10-15" stroke={c} strokeWidth="1.6" />
        </g>
      )}
      {badge === "cat_heritage" && (
        <g fill={ink}>
          <path d="M18 44h28v3H18zM20 30h24v3H20zM32 18l14 10H18z" />
          <rect x="22" y="33" width="3" height="11" />
          <rect x="30.5" y="33" width="3" height="11" />
          <rect x="39" y="33" width="3" height="11" />
        </g>
      )}
      {badge === "cat_symbols" && <path d="M18 32h22m-8-9 9 9-9 9" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
      {badge === "cat_history" && (
        <g fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round">
          <path d="M22 18h20v28H22z" fill={c} />
          <path d="M26 25h12M26 31h12M26 37h8" />
        </g>
      )}
      {badge === "complete_pilgrim" && (
        <g fill={ink}>
          <path d="m32 16 4.4 9 9.9 1.4-7.2 7 1.7 9.8L32 38.6l-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4L32 16Z" />
        </g>
      )}
    </svg>
  );
}
