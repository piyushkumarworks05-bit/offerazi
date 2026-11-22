import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

export type ButtonVariant = "lime" | "pink" | "gold" | "violet" | "sky" | "paper" | "dark" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  lime: "bg-lime text-on-accent border-black shadow-[var(--shadow-pop)]",
  pink: "bg-pink text-on-accent border-black shadow-[var(--shadow-pop)]",
  gold: "bg-gold text-on-accent border-black shadow-[var(--shadow-pop)]",
  violet: "bg-violet text-on-accent border-black shadow-[var(--shadow-pop)]",
  sky: "bg-sky text-on-accent border-black shadow-[var(--shadow-pop)]",
  paper: "bg-paper text-on-paper border-black shadow-[var(--shadow-pop)]",
  dark: "bg-card-2 text-fg border-line hover:border-muted",
  ghost: "bg-transparent text-fg border-transparent hover:bg-card-2",
  danger: "bg-danger text-on-accent border-black shadow-[var(--shadow-pop)]",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-14 px-7 text-base gap-2.5",
};

export function buttonClasses(variant: ButtonVariant = "lime", size: Size = "md", className?: string) {
  return cn(
    "inline-flex select-none items-center justify-center rounded-field border-2 font-pop font-bold uppercase tracking-wide whitespace-nowrap",
    "transition-transform duration-150 enabled:active:translate-y-[2px] enabled:hover:-translate-y-[1px]",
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
      {loading ? <Icon name="progress_activity" className="animate-spin" /> : icon && <Icon name={icon} />}
      <span>{children}</span>
      {iconRight && !loading && <Icon name={iconRight} />}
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
      {icon && <Icon name={icon} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} />}
    </Link>
  );
}
