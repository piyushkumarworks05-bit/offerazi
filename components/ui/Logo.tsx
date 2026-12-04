import Link from "next/link";
import { cn } from "@/lib/cn";

/** The mark: an "O" lens ring with a lime aperture dot. Works alone as the favicon. */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className={cn("shrink-0", className)}>
      <circle cx="16" cy="16" r="12.5" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="16" cy="16" r="4.5" fill="var(--color-action)" />
    </svg>
  );
}

const SIZES = {
  sm: { mark: 24, text: "text-[20px]" },
  md: { mark: 30, text: "text-[24px]" },
  lg: { mark: 44, text: "text-[36px]" },
} as const;

/** The one Offerazi logo: mark + Unbounded "offerazi". Sizes 20 / 24 / 36px type. */
export function Logo({
  href = "/",
  className,
  size = "md",
  markOnly = false,
}: {
  href?: string;
  className?: string;
  size?: keyof typeof SIZES;
  markOnly?: boolean;
  /** @deprecated Stitch-era option, ignored. */
  sparkleFirst?: boolean;
}) {
  const s = SIZES[size];
  return (
    <Link
      href={href}
      aria-label="Offerazi home"
      className={cn("inline-flex items-center gap-2 whitespace-nowrap rounded-md text-fg-strong", className)}
    >
      <LogoMark size={s.mark} />
      {!markOnly && <span className={cn("font-unbounded font-bold leading-none tracking-tight", s.text)}>offerazi</span>}
    </Link>
  );
}
