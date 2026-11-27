import { cn } from "@/lib/cn";

/** Material Symbols icon. Decorative by default (hidden from screen readers). */
export function Icon({
  name,
  fill,
  className,
  label,
}: {
  name: string;
  fill?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cn("icon", !/icon-(sm|md|lg)/.test(className ?? "") && "text-[1.25em]", fill && "icon-fill", className)}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {name}
    </span>
  );
}
