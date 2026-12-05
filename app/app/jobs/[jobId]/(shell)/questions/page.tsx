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

/* Questions: a list with search and filters on the left, the question you are practising on the right. */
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
    <div className="mx-auto flex w-full max-w-content flex-col">
      <PageHeader
        step="questions"
        title="The script leaked."
        sub={
          total > 0
            ? `${total} likely questions from the job post, your CV and their website · ${practised} practised`
            : "Likely questions from the job post, your CV and their website."
        }
      />

      {total > 0 ? (
        <QuestionBank jobId={jobId} company={ctx.job.company_name} questions={questions} reviews={reviews} initial={q} />
      ) : (
        <div>
          <QuestionsPanel jobId={jobId} status={status === "done" ? "pending" : status} error={ctx.job.questions_error} />
        </div>
      )}

      <BottomBar
        jobId={jobId}
        step="questions"
        next={nextStepAction(jobId, "questions", ctx.scorecardUnlocked)}
        nextVariant="secondary"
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
