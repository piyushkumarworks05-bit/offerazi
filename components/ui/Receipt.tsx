import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import { verdictFor, type Verdict } from "@/lib/scores";

export type ReceiptLine = { label: string; value: string };

const STAMP: Record<Verdict, string> = {
  HIT: "border-[#1f7a1f] text-[#1f7a1f]",
  "SEMI-HIT": "border-[#b7791f] text-[#b7791f]",
  FLOP: "border-[#c53030] text-[#c53030]",
};

/** Box-office receipt for a mock round. */
export const Receipt = forwardRef<
  HTMLDivElement,
  { title: string; lines: ReceiptLine[]; overall: number; archetype: string; className?: string; footer?: string }
>(function Receipt({ title, lines, overall, archetype, className, footer }, ref) {
  const verdict = verdictFor(overall);
  return (
    <div
      ref={ref}
      className={cn("ticket-notch-top relative mx-auto w-full max-w-sm bg-paper px-6 pt-8 pb-6 font-mono text-on-paper", className)}
    >
      <p className="text-center text-[10px] font-bold tracking-[0.3em] text-on-paper-muted">OFFERAZI BOX OFFICE</p>
      <h3 className="mt-1 text-center font-display text-2xl uppercase">{title}</h3>
      <div className="my-4 border-t-2 border-dashed border-paper-line" />
      <dl className="space-y-2 text-xs">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-4">
            <dt className="uppercase text-on-paper-muted">{l.label}</dt>
            <dd className="text-right font-bold">{l.value}</dd>
          </div>
        ))}
      </dl>
      <div className="my-4 border-t-2 border-dashed border-paper-line" />
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-widest text-on-paper-muted">OVERALL SCORE</p>
          <p className="font-display text-5xl leading-none">
            {overall.toFixed(1)}
            <span className="text-xl text-on-paper-muted"> / 10</span>
          </p>
        </div>
        <span
          className={cn("-rotate-12 rounded-md border-4 px-2 py-1 font-display text-2xl tracking-wider", STAMP[verdict])}
          aria-label={`Verdict: ${verdict}`}
        >
          {verdict}
        </span>
      </div>
      <p className="mt-4 text-center text-xs italic">&ldquo;{archetype}&rdquo;</p>
      <div className="barcode mx-auto mt-4 h-10 w-48 text-on-paper" aria-hidden />
      {footer && <p className="mt-2 text-center text-[10px] text-on-paper-muted">{footer}</p>}
    </div>
  );
});
