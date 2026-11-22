import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export type ChipTone = "lime" | "pink" | "gold" | "violet" | "sky" | "orange" | "dark" | "paper";

const TONES: Record<ChipTone, string> = {
  lime: "bg-lime text-on-accent border-black",
  pink: "bg-pink text-on-accent border-black",
  gold: "bg-gold text-on-accent border-black",
  violet: "bg-violet text-on-accent border-black",
  sky: "bg-sky text-on-accent border-black",
  orange: "bg-orange text-on-accent border-black",
  dark: "bg-card-2 text-fg border-line",
  paper: "bg-paper-2 text-on-paper border-paper-line",
};

export function Chip({
  children,
  tone = "dark",
  icon,
  className,
}: {
  children: React.ReactNode;
  tone?: ChipTone;
  icon?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1 rounded-chip border px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider",
        TONES[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} className="text-[14px]" />}
      <span className="truncate">{children}</span>
    </span>
  );
}

/** Toggle chip used for filters. */
export function FilterChip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full border-2 px-4 text-xs font-bold uppercase tracking-wide transition-colors",
        active ? "border-black bg-lime text-on-accent" : "border-line bg-card text-fg hover:border-muted",
      )}
    >
      {children}
      {count !== undefined && (
        <span className={cn("rounded-full px-1.5 font-mono text-[10px]", active ? "bg-black/15" : "bg-card-3")}>{count}</span>
      )}
    </button>
  );
}
