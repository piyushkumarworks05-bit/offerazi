import { cn } from "@/lib/cn";

/** Score out of 10 (or a percentage) as a chunky bar. */
export function ScoreBar({
  label,
  value,
  max = 10,
  className,
  showValue = true,
}: {
  label: string;
  value: number;
  max?: number;
  className?: string;
  showValue?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const tone = pct >= 80 ? "bg-good" : pct >= 60 ? "bg-ok" : "bg-low";
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
        <span className="font-bold uppercase tracking-caps">{label}</span>
        {showValue && (
          <span className="font-mono font-bold">
            {max === 100 ? `${Math.round(value)}%` : `${value.toFixed(1)}/${max}`}
          </span>
        )}
      </div>
      <div
        className="h-3 overflow-hidden rounded-full border-2 border-black-edge bg-card-3"
        role="meter"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className={cn("h-full rounded-full transition-[width] duration-slow", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
