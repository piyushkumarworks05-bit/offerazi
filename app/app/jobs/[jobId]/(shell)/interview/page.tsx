import type { Metadata } from "next";
import { loadStep, stepTitle } from "@/lib/data";
import { BottomBar, nextStepAction } from "@/components/app/BottomBar";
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
