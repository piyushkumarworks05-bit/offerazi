import Link from "next/link";
import { cn } from "@/lib/cn";

/** The OFFERAZI wordmark. Never wraps. */
export function Logo({ href = "/", className, size = "md" }: { href?: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const text = size === "lg" ? "text-4xl" : size === "sm" ? "text-xl" : "text-2xl";
  return (
    <Link
      href={href}
      aria-label="Offerazi home"
      className={cn("inline-flex items-center gap-2 whitespace-nowrap font-display uppercase leading-none tracking-wide", text, className)}
    >
      <span className="grid size-[1.3em] place-items-center rounded-md border-2 border-black bg-lime text-[0.7em] text-on-accent shadow-[var(--shadow-pop)]">
        O
      </span>
      <span className="text-fg-strong">
        OFFER<span className="text-lime">AZI</span>
      </span>
    </Link>
  );
}
