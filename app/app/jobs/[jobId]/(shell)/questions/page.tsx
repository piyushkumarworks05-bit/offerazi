import type { Metadata } from "next";
import { BottomBar, nextStepAction } from "@/components/app/BottomBar";
import { PageHeader } from "@/components/app/PageHeader";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { loadStep, stepTitle } from "@/lib/data";
import { isCategory, PRACTISE_GOAL, type BankQuestion } from "@/lib/question-meta";
import { latestFeedback } from "@/lib/questions";
import { createClient } from "@/lib/supabase/server";
import { QuestionBank } from "./QuestionBank";
import { QuestionsPanel } from "./QuestionsPanel";

type Props = { params: Promise<{ jobId: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Questions") };
}

/* Exact port of Stitch 09-questions, filled with this job's real question bank. */
export default async function QuestionsPage({ params, searchParams }: Props) {
  const { jobId } = await params;
  const { q } = await searchParams;
  const ctx = await loadStep(jobId, "questions");
  const supabase = await createClient();
  const { data: rows } = await supabase.from("questions").select("*").eq("job_id", jobId).order("sort", { ascending: true });

  const questions: BankQuestion[] = (rows ?? []).map((r) => ({
    id: r.id,
    category: isCategory(r.category) ? r.category : "role",
    text: r.text,
    why: r.why_they_ask,
    practised: r.practised,
    weak: r.weak,
    attempts: r.attempts,
    best: r.best_score === null ? null : Number(r.best_score),
    hint: r.hint,
    modelAnswer: r.model_answer,
    label: r.source_label ?? null,
  }));
  const reviews = await latestFeedback(supabase, questions.filter((x) => x.attempts > 0).map((x) => x.id));

  const total = questions.length;
  const practised = questions.filter((x) => x.practised).length;
  const remaining = total - practised;
  const done = ctx.progress.questions === "done";
  const status = ctx.job.questions_status;

  return (
    <div className="flex flex-col w-full">
      <PageHeader
        step="questions"
        title="The script leaked."
        sub={`${total > 0 ? total : 40} questions this interview is likely to ask, written from the job post, your CV and their website. Practise until they feel easy.`}
      />

      {total > 0 ? (
        <QuestionBank jobId={jobId} company={ctx.job.company_name} questions={questions} reviews={reviews} initial={q} />
      ) : (
        <div className="mt-space-lg">
          <QuestionsPanel jobId={jobId} status={status === "done" ? "pending" : status} error={ctx.job.questions_error} />
        </div>
      )}

      <BottomBar
        jobId={jobId}
        step="questions"
        next={nextStepAction(jobId, "questions", ctx.scorecardUnlocked)}
        nextVariant={total > 0 ? "primary" : "secondary"}
        middle={
          total > 0 && (
            <>
              <span data-testid="practise-count">
                {practised} of {PRACTISE_GOAL} practised · {remaining} left in the bank
              </span>
              <StitchMarkDone jobId={jobId} step="questions" done={done} label="I've practised" doneLabel="Questions done" />
            </>
          )
        }
      />
    </div>
  );
}
