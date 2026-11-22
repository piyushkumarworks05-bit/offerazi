import { cn } from "@/lib/cn";

type Tone = "gold" | "lime" | "pink" | "violet" | "sky" | "paper";
const TONES: Record<Tone, string> = {
  gold: "bg-gold text-on-accent",
  lime: "bg-lime text-on-accent",
  pink: "bg-pink text-on-accent",
  violet: "bg-violet text-on-accent",
  sky: "bg-sky text-on-accent",
  paper: "bg-paper text-on-paper",
};

/** A small rotated sticker label ("Premiere in 5 days", "Sample"...). Stays inside its box. */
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
        "inline-block max-w-full whitespace-nowrap rounded-md border-2 border-black px-2.5 py-1 font-pop text-[11px] font-bold uppercase tracking-wide shadow-[var(--shadow-pop)]",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
