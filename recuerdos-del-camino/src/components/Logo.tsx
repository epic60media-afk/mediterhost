import { BADGE, SHELL_TILT, shellBands, shellEars, shellOutline } from "@/lib/brand/shell";

const NAVY = "#002453";
const SUN = "#FFCD00";
const GOLD = "#E8A900";

/** Brand mark: navy pilgrim stamp with a tilted golden scallop. */
export function BrandMark({ size = 40, className, badge = true }: { size?: number; className?: string; badge?: boolean }) {
  const shell = (
    <g transform={`rotate(${SHELL_TILT} 50 60)`}>
      <path d={shellEars()} fill={SUN} stroke={NAVY} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={shellOutline()} fill={SUN} />
      <path d={shellBands()} fill={GOLD} />
      <path d={shellOutline()} fill="none" stroke={NAVY} strokeWidth={2.6} strokeLinejoin="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      {badge ? (
        <>
          <circle cx={BADGE.cx} cy={BADGE.cy} r={BADGE.r} fill={NAVY} />
          <circle cx={BADGE.cx} cy={BADGE.cy} r={BADGE.r - 4} fill="none" stroke={SUN} strokeWidth={1.4} strokeDasharray="2.2 3" />
          <g transform="translate(53 53) scale(0.8) translate(-50 -59)">{shell}</g>
        </>
      ) : (
        shell
      )}
    </svg>
  );
}

export function Logo({ compact = false, tagline, inverted = false }: { compact?: boolean; tagline?: string; inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <BrandMark size={compact ? 36 : 56} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold ${compact ? "text-[15px] sm:text-base" : "text-2xl sm:text-[28px]"} ${inverted ? "text-white" : "text-navy"}`}
        >
          Recuerdos del Camino
        </span>
        {tagline && (
          <span className={`mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${inverted ? "text-sun" : "text-navy-500"}`}>{tagline}</span>
        )}
      </span>
    </span>
  );
}
