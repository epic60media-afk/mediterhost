/** Decorative Galician landscape used behind the login and hero areas. */
export function Landscape({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe9f5" />
          <stop offset="1" stopColor="#fdf7e3" />
        </linearGradient>
      </defs>
      <rect width="1200" height="420" fill="url(#ls-sky)" />
      <circle cx="960" cy="120" r="46" fill="#FFE27A" opacity="0.8" />
      {/* distant cathedral silhouette */}
      <g fill="#b9c6d8" transform="translate(800 150)">
        <rect x="0" y="40" width="34" height="110" />
        <path d="M-4 40h42l-21-46z" />
        <rect x="86" y="40" width="34" height="110" />
        <path d="M82 40h42l-21-46z" />
        <rect x="30" y="80" width="60" height="70" />
        <path d="M30 80l30-26 30 26z" />
        <circle cx="17" cy="-10" r="4" />
        <circle cx="103" cy="-10" r="4" />
      </g>
      <path d="M0 300 C180 230 320 260 470 240 S800 200 960 250 S1150 260 1200 240 V420 H0Z" fill="#b8d8a8" />
      <path d="M0 340 C160 300 300 320 460 300 S760 280 900 310 S1100 330 1200 300 V420 H0Z" fill="#8cc07a" />
      <path d="M0 380 C200 350 380 372 600 350 S960 340 1200 360 V420 H0Z" fill="#5fa35a" />
      {/* the path */}
      <path d="M180 420 C300 380 420 360 560 345 S820 320 900 300" fill="none" stroke="#f3e6c4" strokeWidth="26" strokeLinecap="round" />
      <path d="M180 420 C300 380 420 360 560 345 S820 320 900 300" fill="none" stroke="#FFCD00" strokeWidth="4" strokeDasharray="14 16" strokeLinecap="round" />
      {/* trees */}
      {[90, 140, 380, 1040, 1100, 1150].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i < 3 ? 318 - i * 6 : 300 + (i % 2) * 8})`}>
          <rect x="-3" y="0" width="6" height="22" fill="#6b5a3e" />
          <ellipse cx="0" cy="-6" rx="18" ry="24" fill={i % 2 ? "#3f8a4a" : "#4d9a55"} />
        </g>
      ))}
      {/* waymark */}
      <g transform="translate(640 296)">
        <path d="M-12 50 L-10 0 Q0 -8 10 0 L12 50Z" fill="#d9d2c3" stroke="#a79f8f" strokeWidth="2" />
        <rect x="-8" y="6" width="16" height="16" rx="2" fill="#002453" />
        <path d="M-5 18 L0 8 L5 18" fill="none" stroke="#FFCD00" strokeWidth="2" />
        <path d="M-6 32h10l-3-3m3 3-3 3" fill="none" stroke="#FFCD00" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
