import { Barcode } from "@/components/ui/Barcode";
import { cn } from "@/lib/cn";
import type { Verdict } from "@/lib/scores";

export type ReceiptLine = { label: string; value: string };

const STAMP: Record<Verdict, string> = {
  HIT: "border-lime text-ink-fg bg-lime/30",
  "SEMI-HIT": "border-gold text-ink-fg bg-gold/30",
  FLOP: "border-pink text-pink-fg bg-pink/10",
};

/**
 * The box-office receipt for a mock round, in the paper-ticket style of the Overview "Box-Office Report".
 * The score shown is always the stored overall, so it matches the scorecard and the Overview.
 */
export function Receipt({
  round,
  lines,
  overall,
  verdict,
  archetype,
  code,
  className,
}: {
  round: string;
  lines: ReceiptLine[];
  overall: number;
  verdict: Verdict;
  archetype: string;
  code: string;
  className?: string;
}) {
  return (
    <div
      data-testid="receipt"
      className={cn("relative w-full max-w-sm mx-auto bg-paper text-ink-fg rounded-xl border-2 border-black-edge shadow-[4px_4px_0px_var(--c-shadow)] overflow-hidden select-none", className)}
    >
      <div aria-hidden className="pointer-events-none absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background border-2 border-black-edge z-20"></div>
      <div aria-hidden className="pointer-events-none absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background border-2 border-black-edge z-20"></div>
      <div className="relative flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink-edge/20 pb-3">
          <span className="font-sticker-label text-xs bg-ink text-gold-fg px-2.5 py-0.5 rounded font-bold uppercase tracking-wider border border-black-edge shadow-[1px_1px_0_0_var(--c-shadow)]">ADMIT ONE</span>
          <span className="font-mono text-xs uppercase tracking-wider font-semibold text-ink-fg/75">{round}</span>
        </div>
        <h2 className="font-display-hero text-4xl leading-none uppercase tracking-wide text-ink-fg m-0">BOX-OFFICE REPORT</h2>
        <dl className="flex flex-col gap-2 font-mono text-xs m-0">
          {lines.map((l) => (
            <div key={l.label} className="flex items-start justify-between gap-4 border-b border-dotted border-ink-edge/15 pb-1.5">
              <dt className="uppercase tracking-wider text-ink-fg/70 font-bold shrink-0">{l.label}</dt>
              <dd className="text-right font-bold m-0 min-w-0 break-words">{l.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-end justify-between gap-3 pt-1">
          <div className="flex flex-col">
            <span className="font-label-caps text-xs text-ink-fg/70 font-bold uppercase tracking-wider">OVERALL</span>
            <span className="font-display-hero text-6xl leading-none text-ink-fg tracking-tight" data-testid="receipt-overall">
              {overall.toFixed(1)}
              <span className="font-mono text-base text-ink-fg/60">/10</span>
            </span>
          </div>
          <span
            className={cn("-rotate-12 rounded-md border-4 px-2.5 py-1 font-display-hero text-2xl tracking-wider uppercase shadow-[2px_2px_0_0_var(--c-shadow)]", STAMP[verdict])}
            aria-label={`Verdict: ${verdict}`}
          >
            {verdict}
          </span>
        </div>
        <div className="bg-ink text-paper-fg rounded-xl p-3.5 border border-black-edge shadow-[2px_2px_0_0_var(--c-shadow)]">
          <span className="font-sticker-label text-xs text-lime-fg tracking-wider uppercase font-bold block mb-1">ARCHETYPE</span>
          <p className="font-body-md text-sm text-paper-fg/90 leading-snug m-0">{archetype}</p>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-dashed border-ink-edge/25 pt-3">
          <Barcode className="h-8 w-36 text-ink-fg" />
          <span className="font-mono text-xs text-ink-fg/70 tracking-wider font-bold uppercase">{code}</span>
        </div>
      </div>
    </div>
  );
}
