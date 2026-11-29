import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export type ChipTone = "lime" | "pink" | "gold" | "violet" | "sky" | "orange" | "dark" | "paper";

const TONES: Record<ChipTone, string> = {
  lime: "bg-lime text-on-accent border-black-edge",
  pink: "bg-pink text-on-accent border-black-edge",
  gold: "bg-gold text-on-accent border-black-edge",
  violet: "bg-violet text-on-accent border-black-edge",
  sky: "bg-sky text-on-accent border-black-edge",
  orange: "bg-orange text-on-accent border-black-edge",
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
        "inline-flex h-tag max-w-full items-center gap-1 rounded-tag border px-2 font-mono text-xs font-bold uppercase tracking-caps",
        TONES[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} className="icon-sm" />}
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
        "tap-target inline-flex h-chip items-center gap-2 rounded-control border-2 px-3 text-xs font-bold uppercase tracking-caps transition-colors duration-fast",
        active ? "border-black-edge bg-lime text-on-accent" : "border-line bg-card text-fg hover:border-muted",
      )}
    >
      {children}
      {count !== undefined && (
        <span className={cn("rounded-full px-2 font-mono text-xs", active ? "bg-black/15" : "bg-card-3")}>{count}</span>
      )}
    </button>
  );
}
