import type { Metadata } from "next";
import { MarkDone } from "@/components/app/MarkDone";
import { PageFooter } from "@/components/app/PageFooter";
import { PageHeader, SampleBanner } from "@/components/app/PageHeader";
import { loadStep, stepTitle } from "@/lib/data";
import { QuestionBank } from "./QuestionBank";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Questions") };
}

export default async function QuestionsPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "questions");
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        kicker={`Step 4 · Questions · ${ctx.job.role_title}`}
        title="Rehearse your lines"
        sub="Likely questions for this role, built from the job description and your CV. Labels tell you where each one comes from."
        aside={<MarkDone jobId={jobId} step="questions" done={ctx.progress.questions === "done"} label="I've practised" doneLabel="Questions done" />}
      />
      <SampleBanner what="sample questions" when="in a later update, generated for your job" />
      <QuestionBank />
      <PageFooter jobId={jobId} step="questions" scorecardUnlocked={ctx.scorecardUnlocked} />
    </div>
  );
}
