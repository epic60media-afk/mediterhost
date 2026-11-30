/** Small illustrations for the five "how it works" steps. */
export function StepArt({ step }: { step: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <svg viewBox="0 0 200 140" className="h-auto w-full max-w-[220px] rounded-2xl" aria-hidden="true">
      <rect width="200" height="140" rx="18" fill="#f2f5f9" />
      {step === 1 && (
        <g>
          <path d="M0 110 C50 80 90 100 130 85 S190 70 200 75 V140 H0Z" fill="#cfe5c2" />
          <path d="M20 120 C60 100 80 70 120 70 S170 40 185 30" fill="none" stroke="#fbf3dc" strokeWidth="12" strokeLinecap="round" />
          <path d="M20 120 C60 100 80 70 120 70 S170 40 185 30" fill="none" stroke="#FFCD00" strokeWidth="3" strokeDasharray="7 7" strokeLinecap="round" />
          {[[40, 108], [92, 78], [150, 55]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="11" fill={i === 0 ? "#FFCD00" : "#e6eaf0"} stroke={i === 0 ? "#002453" : "#fff"} strokeWidth="3" />
            </g>
          ))}
          <g transform="translate(185 28)">
            <circle r="13" fill="#002453" />
            <path d="M-5 0h8m-3-4 4 4-4 4" stroke="#FFCD00" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}
      {step === 2 && (
        <g>
          <rect x="68" y="14" width="64" height="112" rx="12" fill="#002453" />
          <rect x="74" y="24" width="52" height="88" rx="6" fill="#fff" />
          <path d="M100 82s14-12.5 14-23a14 14 0 1 0-28 0c0 10.5 14 23 14 23Z" fill="#FFCD00" stroke="#002453" strokeWidth="2.4" />
          <circle cx="100" cy="59" r="5" fill="#002453" />
          <circle cx="100" cy="59" r="30" fill="none" stroke="#FFCD00" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="80" y="96" width="40" height="10" rx="5" fill="#FFCD00" />
        </g>
      )}
      {step === 3 && (
        <g>
          <g transform="translate(46 20) rotate(-8)">
            <rect width="62" height="90" rx="8" fill="#e6eaf0" stroke="#c7cfdb" strokeWidth="2" />
            <rect x="8" y="10" width="46" height="36" rx="4" fill="#cdd5df" />
            <rect x="20" y="56" width="22" height="18" rx="4" fill="#99a7bb" />
          </g>
          <path d="M112 70h14m-5-5 5 5-5 5" stroke="#002453" strokeWidth="3" fill="none" strokeLinecap="round" />
          <g transform="translate(132 22) rotate(6)">
            <rect width="58" height="90" rx="8" fill="#fff" stroke="#FFCD00" strokeWidth="3" />
            <rect x="7" y="10" width="44" height="36" rx="4" fill="#bfe0f2" />
            <path d="M7 40 C20 30 34 38 51 30 V46 H7Z" fill="#8cc07a" />
            <rect x="7" y="54" width="34" height="6" rx="3" fill="#002453" />
            <rect x="7" y="64" width="26" height="5" rx="2.5" fill="#99a7bb" />
          </g>
        </g>
      )}
      {step === 4 && (
        <g>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={22 + (i % 4) * 40} y={20 + Math.floor(i / 4) * 52} width="32" height="44" rx="6" fill={i < 5 ? "#FFCD00" : "#e6eaf0"} stroke={i < 5 ? "#002453" : "#c7cfdb"} strokeWidth="2" />
          ))}
          <rect x="22" y="124" width="152" height="8" rx="4" fill="#e6eaf0" />
          <rect x="22" y="124" width="95" height="8" rx="4" fill="#FFCD00" />
        </g>
      )}
      {step === 5 && (
        <g>
          <g transform="translate(100 74)">
            <rect x="-34" y="-26" width="68" height="56" fill="#efe6d2" stroke="#b6a684" strokeWidth="2" />
            <rect x="-50" y="-58" width="18" height="88" fill="#f3ead6" stroke="#b6a684" strokeWidth="2" />
            <rect x="32" y="-58" width="18" height="88" fill="#f3ead6" stroke="#b6a684" strokeWidth="2" />
            <path d="M-52 -58 L-41 -78 L-30 -58Z M30 -58 L41 -78 L52 -58Z" fill="#c9b68f" />
            <path d="M-10 30 V8 a10 10 0 0 1 20 0 V30Z" fill="#7a6a4f" />
          </g>
          <g transform="translate(150 104) rotate(-14)">
            <rect x="-38" y="-14" width="76" height="28" rx="6" fill="none" stroke="#002453" strokeWidth="3" />
            <path d="M-26 0h52" stroke="#002453" strokeWidth="3" strokeDasharray="4 4" />
          </g>
        </g>
      )}
    </svg>
  );
}
