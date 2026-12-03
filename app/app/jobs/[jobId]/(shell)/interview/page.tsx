import type { Metadata } from "next";
import Link from "next/link";
import { loadStep, stepTitle } from "@/lib/data";
import { stepHref } from "@/lib/steps";
import { PreCallCheck } from "./PreCallCheck";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Mock interview") };
}

/* The Stitch 08 pre-call tech check card, shown as the lobby before the room. */
export default async function InterviewPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "interview");
  const rounds = ctx.completedInterviews.length;
  return (
    <div className="flex flex-col w-full">
      <PreCallCheck jobId={jobId} round1Done={ctx.round1Done} round2Done={ctx.round2Done} />

      {/* BOTTOM WORKSPACE FOOTER */}
      <nav aria-label="Step navigation" className="w-full bg-ink py-space-md px-space-lg rounded-xl mb-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-md shadow-[4px_4px_0px_var(--c-shadow)]">
        <Link className="flex min-h-tap items-center gap-2 rounded-md text-on-surface-variant hover:text-on-surface transition-colors font-title-md text-sm" href={stepHref(jobId, "questions")}>
          <span aria-hidden className="material-symbols-outlined icon-md">arrow_back</span>
          <span>Back: Questions</span>
        </Link>
        <div className="flex items-center gap-space-xs text-on-surface-variant text-body-sm text-center">
          <span aria-hidden className={`inline-block w-2 h-2 rounded-full ${rounds ? "bg-lime" : "bg-outline"}`}></span>
          <span>{rounds ? `${rounds} round${rounds === 1 ? "" : "s"} done` : "No rounds yet"}</span>
        </div>
        {ctx.scorecardUnlocked ? (
          <Link className="flex items-center gap-space-xs bg-surface-container-high text-on-surface border border-border-dark hover:bg-surface-bright font-title-md text-sm px-4 h-control-md rounded-full transition-all active:scale-[0.98]" href={stepHref(jobId, "scorecard")}>
            <span>Next: Scorecard</span>
            <span aria-hidden className="material-symbols-outlined icon-md font-bold">arrow_forward</span>
          </Link>
        ) : (
          <span className="text-on-surface-variant text-body-sm">Scorecard unlocks after a round</span>
        )}
      </nav>
    </div>
  );
}
