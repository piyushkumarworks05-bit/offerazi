import { cn } from "@/lib/cn";

type Tone = "gold" | "lime" | "pink" | "violet" | "sky" | "paper";
const TONES: Record<Tone, string> = {
  gold: "bg-gold text-ink-fg",
  lime: "bg-lime text-ink-fg",
  pink: "bg-pink-deep text-paper-fg",
  violet: "bg-violet text-paper-fg",
  sky: "bg-sky text-ink-fg",
  paper: "bg-paper text-ink-fg",
};

/** A rotated sticker label, as in Stitch: Anton sticker-label, small radius, hard ink drop shadow. */
export function Sticker({
  children,
  tone = "gold",
  rotate = -3,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  rotate?: number;
  className?: string;
}) {
  return (
    <span
      style={{ transform: `rotate(${rotate}deg)` }}
      className={cn(
        "inline-flex max-w-full select-none items-center gap-1 whitespace-nowrap rounded px-4 py-2 font-sticker-label text-sticker-label uppercase shadow-[0_4px_0_0_var(--c-ink)]",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
