import type { Metadata } from "next";
import Link from "next/link";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { loadStep, stepTitle } from "@/lib/data";
import { isCategory, PRACTISE_GOAL, type BankQuestion } from "@/lib/question-meta";
import { latestFeedback } from "@/lib/questions";
import { stepHref } from "@/lib/steps";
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
      {/* Hero Header Block */}
      <div className="relative flex flex-col pt-space-xl">
        <div className="relative bg-surface-container-low border-2 border-primary-edge rounded-2xl p-space-lg shadow-[4px_4px_0_var(--c-shadow)] transition-all hover:bg-card-dark mb-space-md overflow-hidden">
          <div className="flex flex-col gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg text-primary-fg tracking-wide uppercase leading-none">THE SCRIPT LEAKED.</h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl leading-relaxed">
              {total > 0
                ? `${total} questions this interview is likely to throw at you, written from the job post, your CV and their website. Practise till they're boring and you sound like a co-founder.`
                : "40 questions this interview is likely to throw at you, written from the job post, your CV and their website. Practise till they're boring and you sound like a co-founder."}
            </p>
          </div>
        </div>
      </div>

      {total > 0 ? (
        <QuestionBank jobId={jobId} company={ctx.job.company_name} questions={questions} reviews={reviews} initial={q} />
      ) : (
        <div className="mt-space-lg">
          <QuestionsPanel jobId={jobId} status={status === "done" ? "pending" : status} error={ctx.job.questions_error} />
        </div>
      )}

      {/* PAGE FOOTER NAVIGATION */}
      <nav aria-label="Step navigation" className="w-full pt-space-xl pb-space-xl mt-space-md flex items-center justify-between flex-wrap gap-space-md">
        <Link
          className="flex items-center gap-space-xs text-on-surface hover:text-lime-fg font-title-md text-title-md transition-colors px-4 h-control-md rounded-full hover:bg-card-dark"
          href={stepHref(jobId, "company")}
        >
          <span aria-hidden className="material-symbols-outlined icon-md">arrow_back</span>
          <span>Back: Company Prep</span>
        </Link>
        <div className="flex items-center gap-space-md flex-wrap justify-end">
          <span className="font-body-sm text-body-sm text-outline hidden sm:inline-block" data-testid="practise-count">
            Step 3 of 5 {done ? "Complete" : "In progress"} • {practised} of {PRACTISE_GOAL} practised • {remaining} question{remaining === 1 ? "" : "s"} remaining in bucket
          </span>
          {total > 0 && <StitchMarkDone jobId={jobId} step="questions" done={done} label="I've practised" doneLabel="Questions done" />}
          <Link
            className="flex items-center gap-space-xs bg-lime text-ink-fg font-title-md text-title-md px-6 h-control-md rounded-full shadow-[2px_2px_0px_var(--c-shadow)] hover:bg-primary-fixed-dim transition-all active:scale-[0.98]"
            href={stepHref(jobId, "interview")}
          >
            <span>Next: Mock interview</span>
            <span aria-hidden className="material-symbols-outlined icon-md">arrow_forward</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
