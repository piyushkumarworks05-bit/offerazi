import type { Metadata } from "next";
import { loadStep, stepTitle } from "@/lib/data";
import { BottomBar, nextStepAction } from "@/components/app/BottomBar";
import { PageHeader } from "@/components/app/PageHeader";
import { JoinCall } from "./JoinCall";

type Props = { params: Promise<{ jobId: string }>; searchParams: Promise<{ round?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Mock interview") };
}

/* The one join screen before a mock round. The room itself starts as soon as you join. */
export default async function InterviewPage({ params, searchParams }: Props) {
  const { jobId } = await params;
  const { round: r } = await searchParams;
  const ctx = await loadStep(jobId, "interview");
  const rounds = ctx.completedInterviews.length;
  const initialRound = r === "2" ? 2 : r === "1" ? 1 : ctx.round1Done && !ctx.round2Done ? 2 : 1;
  return (
    <div className="flex w-full flex-col">
      <PageHeader
        step="interview"
        title="Lights. Camera. Hired?"
        sub={`A voice call with Naisha, your AI interviewer, about ${ctx.job.role_title} at ${ctx.job.company_name}.`}
      />

      <JoinCall jobId={jobId} initialRound={initialRound} round1Done={ctx.round1Done} round2Done={ctx.round2Done} />

      <BottomBar
        jobId={jobId}
        step="interview"
        next={nextStepAction(jobId, "interview", ctx.scorecardUnlocked)}
        nextVariant="secondary"
        middle={<span>{rounds ? `${rounds} round${rounds === 1 ? "" : "s"} done` : "Scorecard unlocks after your first round"}</span>}
      />
    </div>
  );
}
