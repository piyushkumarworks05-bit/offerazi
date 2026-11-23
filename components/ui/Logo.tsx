import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * The OFFERAZI wordmark exactly as in Stitch: Anton, white, plus a lime "auto_awesome" sparkle.
 * Public pages put the sparkle after the word; the app sidebar puts it before.
 */
export function Logo({
  href = "/",
  className,
  size = "md",
  sparkleFirst = false,
}: {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  sparkleFirst?: boolean;
}) {
  const text = size === "lg" ? "text-headline-lg" : size === "sm" ? "text-2xl" : "text-headline-md";
  const sparkle = (
    <span aria-hidden className="material-symbols-outlined select-none text-[20px] text-lime">
      auto_awesome
    </span>
  );
  return (
    <Link
      href={href}
      aria-label="Offerazi home"
      className={cn("inline-flex items-center whitespace-nowrap", sparkleFirst ? "gap-2" : "gap-space-xs", className)}
    >
      {sparkleFirst && sparkle}
      <span className={cn("font-headline-md uppercase leading-none tracking-wider text-primary", text)}>OFFERAZI</span>
      {!sparkleFirst && sparkle}
    </Link>
  );
}
