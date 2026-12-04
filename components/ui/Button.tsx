import Link from "next/link";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

/**
 * Step 2 buttons: plain labels (sentence case, Sora semibold), pill shape, no hard shadow,
 * a small press-down on click. Four real roles:
 *  - primary   the one main action on a screen (lime)
 *  - secondary everything else (quiet filled surface with a hairline)
 *  - ghost     low-weight actions in toolbars and rows
 *  - danger    destructive actions
 * The old Stitch colour names still work and map onto these roles, so older screens keep building.
 */
export type ButtonRole = "primary" | "secondary" | "ghost" | "danger";
type LegacyVariant = "lime" | "pink" | "gold" | "violet" | "sky" | "paper" | "dark";
export type ButtonVariant = ButtonRole | LegacyVariant;
type Size = "sm" | "md" | "lg";

const LEGACY: Record<LegacyVariant, ButtonRole> = {
  lime: "primary",
  dark: "secondary",
  sky: "secondary",
  paper: "secondary",
  pink: "primary",
  gold: "primary",
  violet: "primary",
};

const ROLES: Record<ButtonRole, string> = {
  primary: "bg-action text-on-action hover:brightness-105",
  secondary: "border border-line bg-card-2 text-fg hover:bg-card-3",
  ghost: "bg-transparent text-muted hover:bg-card-2 hover:text-fg",
  danger: "bg-error-container text-on-error-container hover:brightness-110",
};

const SIZES: Record<Size, string> = {
  sm: "tap-target h-control-sm gap-1.5 px-4 text-sm",
  md: "h-control-md gap-2 px-5 text-[0.9375rem]",
  lg: "h-control-lg gap-2 px-7 text-base",
};

export function roleOf(variant: ButtonVariant = "primary"): ButtonRole {
  return variant in LEGACY ? LEGACY[variant as LegacyVariant] : (variant as ButtonRole);
}

export function buttonClasses(variant: ButtonVariant = "primary", size: Size = "md", className?: string) {
  return cn(
    "press inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-sans font-semibold leading-none",
    "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    ROLES[roleOf(variant)],
    SIZES[size],
    className,
  );
}

const ICON_SIZE: Record<Size, string> = { sm: "icon-sm", md: "icon-md", lg: "icon-md" };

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
  size = "md",
  icon,
  iconRight,
  loading,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const iconClass = ICON_SIZE[size];
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className)}
      {...rest}
    >
      {loading ? <Icon name="progress_activity" className={cn("animate-spin", iconClass)} /> : icon && <Icon name={icon} className={iconClass} />}
      <span>{children}</span>
      {iconRight && !loading && <Icon name={iconRight} className={iconClass} />}
    </button>
  );
}

export function ButtonLink({
  href,
  variant,
  size = "md",
  icon,
  iconRight,
  className,
  children,
  ...rest
}: CommonProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const iconClass = ICON_SIZE[size];
  return (
    <Link href={href} className={buttonClasses(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} className={iconClass} />}
      <span>{children}</span>
      {iconRight && <Icon name={iconRight} className={iconClass} />}
    </Link>
  );
}
