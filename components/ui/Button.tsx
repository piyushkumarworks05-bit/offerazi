import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export type ButtonVariant = "lime" | "pink" | "gold" | "violet" | "sky" | "paper" | "dark" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

// Stitch buttons: pill shape, Anton sticker-label caps, hard ink drop shadow, no border.
const POP = "shadow-[0_4px_0_0_var(--c-ink)] hover:brightness-110";
const VARIANTS: Record<ButtonVariant, string> = {
  lime: `bg-lime text-ink-fg ${POP}`,
  pink: `bg-pink-deep text-paper-fg ${POP}`,
  gold: `bg-gold text-ink-fg ${POP}`,
  violet: `bg-violet text-paper-fg ${POP}`,
  sky: `bg-sky text-ink-fg ${POP}`,
  paper: `bg-paper text-ink-fg ${POP}`,
  dark: "bg-surface-container-high text-on-surface hover:bg-surface-bright",
  ghost: "bg-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container",
  danger: `bg-error-container text-on-error-container ${POP}`,
};

const SIZES: Record<Size, string> = {
  sm: "tap-target h-control-sm px-4 font-label-caps text-label-caps gap-2",
  md: "h-control-md px-6 font-sticker-label text-sticker-label gap-2",
  lg: "h-control-lg px-8 font-sticker-label text-sticker-label gap-2",
};

export function buttonClasses(variant: ButtonVariant = "lime", size: Size = "md", className?: string) {
  return cn(
    "inline-flex select-none items-center justify-center rounded-full uppercase whitespace-nowrap",
    "transition-all duration-fast ease-standard enabled:active:scale-[0.99]",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: Size;
  icon?: string;
  iconRight?: string;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function Button({
  variant,
  size,
  icon,
  iconRight,
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
      {...rest}
    >
      {loading ? <Icon name="progress_activity" className="animate-spin icon-md" /> : icon && <Icon name={icon} className="icon-md" />}
      <span>{children}</span>
      {iconRight && !loading && <Icon name={iconRight} className="icon-md" />}
    </button>
  );
}

export function ButtonLink({
  href,
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  ...rest
}: CommonProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} className="icon-md" />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} className="icon-md" />}
    </Link>
  );
}
