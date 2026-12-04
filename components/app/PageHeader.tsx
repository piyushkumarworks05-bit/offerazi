import { cn } from "@/lib/cn";
import { PREP_STEPS, STEP_META, stepNumber, type Step } from "@/lib/steps";

/** "Step 3 of 5 · Questions" — the one place a step count is written. */
export function stepEyebrow(step: Step): string {
  if (step === "overview") return "Overview";
  return `Step ${stepNumber(step)} of ${PREP_STEPS.length} · ${STEP_META[step].label}`;
}

/**
 * Top of every app page: eyebrow, H1, one line. Filmi voice belongs in the H1 only;
 * the eyebrow and the line stay plain. `aside` holds at most one small stat or chip.
 */
export function PageHeader({
  step,
  eyebrow,
  title,
  sub,
  aside,
  className,
}: {
  /** Prep step: the eyebrow is built from lib/steps.ts. */
  step?: Step;
  /** Eyebrow for pages that aren't steps (Settings, Add a job). */
  eyebrow?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  const kicker = step ? stepEyebrow(step) : eyebrow;
  return (
    <header className={cn("mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4", className)}>
      <div className="min-w-0 max-w-3xl">
        {kicker && <p className="text-sm font-semibold text-muted">{kicker}</p>}
        <h1 className="mt-2 font-display text-h1 text-balance text-fg-strong uppercase">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-body-l text-pretty text-fg">{sub}</p>}
      </div>
      {aside && <div className="min-w-0 max-w-full [overflow-wrap:anywhere] sm:shrink-0">{aside}</div>}
    </header>
  );
}
