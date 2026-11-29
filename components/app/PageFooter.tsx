import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { STEP_META, nextStep, prevStep, stepHref, type Step } from "@/lib/steps";

/** "← Back: [previous step]" and "Next: [next step] →" at the bottom of each prep screen. */
export function PageFooter({ jobId, step, scorecardUnlocked }: { jobId: string; step: Step; scorecardUnlocked: boolean }) {
  const prev = prevStep(step);
  const next = nextStep(step);
  const nextLocked = next === "scorecard" && !scorecardUnlocked;
  return (
    <nav aria-label="Step navigation" className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
      {prev ? (
        <Link href={stepHref(jobId, prev)} className="inline-flex items-center gap-2 rounded-field px-3 py-2 text-sm font-semibold text-muted hover:bg-card hover:text-fg">
          <Icon name="arrow_back" /> Back: {STEP_META[prev].label}
        </Link>
      ) : (
        <span />
      )}
      {next &&
        (nextLocked ? (
          <span
            aria-disabled="true"
            title="Finish a mock round first"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-field px-3 py-2 text-sm font-semibold text-muted"
          >
            <Icon name="lock" /> Next: {STEP_META[next].label} (finish a mock round first)
          </span>
        ) : (
          <Link
            href={stepHref(jobId, next)}
            className="inline-flex items-center gap-2 rounded-field border-2 border-black-edge bg-lime px-4 py-2 text-sm font-bold text-on-accent shadow-[var(--shadow-pop)]"
          >
            Next: {STEP_META[next].label} <Icon name="arrow_forward" />
          </Link>
        ))}
    </nav>
  );
}
