import Link from "next/link";
import type { ReactNode } from "react";
import { STEP_META, nextStep, prevStep, stepHref, type Step } from "@/lib/steps";

/* The Stitch "PAGE FOOTER NAVIGATION" row: ← Back / Next step: … / Next: X →. */
const NEXT_NOTE: Partial<Record<Step, string>> = {
  resume: "Résumé Optimizer",
  company: "Company Intel & Cheat-sheet",
  questions: "Question Bank",
  interview: "Mock Interview Room",
  scorecard: "Scorecard & Reviews",
};

export function StitchStepFooter({ jobId, step, scorecardUnlocked, children }: { jobId: string; step: Step; scorecardUnlocked: boolean; children?: ReactNode }) {
  const prev = prevStep(step);
  const next = nextStep(step);
  const nextLocked = next === "scorecard" && !scorecardUnlocked;
  return (
    <nav aria-label="Step navigation" className="flex items-center justify-between flex-wrap gap-space-md pt-space-lg border-t border-border-dark mt-space-md">
      {prev ? (
        <Link href={stepHref(jobId, prev)} className="flex items-center gap-space-xs text-on-surface-variant hover:text-primary transition-colors font-body-md text-body-md font-semibold">
          <span aria-hidden className="material-symbols-outlined text-lg">arrow_back</span>
          <span>← Back: {STEP_META[prev].label}</span>
        </Link>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-space-md flex-wrap justify-end">
        {children}
        {next && <span className="font-body-sm text-body-sm text-outline hidden sm:inline">Next step: {NEXT_NOTE[next] ?? STEP_META[next].title}</span>}
        {next &&
          (nextLocked ? (
            <span
              aria-disabled="true"
              title="Finish a mock round first"
              className="flex items-center gap-space-xs bg-surface-container-high text-outline font-body-md text-body-md font-bold px-space-lg py-space-sm rounded-xl border border-border-dark cursor-not-allowed"
            >
              <span aria-hidden className="material-symbols-outlined text-lg">lock</span>
              <span>Next: {STEP_META[next].label} (finish a mock round first)</span>
            </span>
          ) : (
            <Link
              href={stepHref(jobId, next)}
              className="flex items-center gap-space-xs bg-lime text-ink font-body-md text-body-md font-bold px-space-lg py-space-sm rounded-xl shadow-[0_3px_0_0_#000000] hover:bg-lime/90 transition-all"
            >
              <span>Next: {STEP_META[next].label} →</span>
              <span aria-hidden className="material-symbols-outlined text-lg">arrow_forward</span>
            </Link>
          ))}
      </div>
    </nav>
  );
}
