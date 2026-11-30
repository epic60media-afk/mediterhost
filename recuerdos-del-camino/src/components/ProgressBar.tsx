export function ProgressBar({ value, label, tone = "light", size = "md" }: { value: number; label: string; tone?: "light" | "dark"; size?: "sm" | "md" }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      aria-label={label}
      className={`w-full overflow-hidden rounded-full ${size === "sm" ? "h-2" : "h-3.5"} ${tone === "dark" ? "bg-white/15" : "bg-navy-100"}`}
    >
      <div className="h-full rounded-full bg-sun transition-[width] duration-700" style={{ width: `${v}%`, minWidth: v > 0 ? "0.75rem" : 0 }} />
    </div>
  );
}
