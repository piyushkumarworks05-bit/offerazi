import type { Metadata } from "next";
import Link from "next/link";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { loadStep, stepTitle } from "@/lib/data";
import { sampleQuestions } from "@/lib/sample";
import { stepHref } from "@/lib/steps";
import { QuestionBank } from "./QuestionBank";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Questions") };
}

/* Exact port of Stitch 09-questions. Questions are the Stitch samples until real ones ship. */
export default async function QuestionsPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "questions");
  const total = sampleQuestions.length;
  const remaining = sampleQuestions.filter((q) => !q.practised).length;
  const done = ctx.progress.questions === "done";
  return (
    <div className="flex flex-col w-full">
      {/* Hero Header Block */}
      <div className="relative flex flex-col pt-space-xl">
        <div className="relative bg-surface-container-low border-2 border-primary rounded-2xl p-space-lg shadow-[4px_4px_0_#000000] transition-all hover:bg-card-dark mb-space-md overflow-hidden">
          <div className="flex flex-col gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-wide uppercase leading-none">THE SCRIPT LEAKED.</h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl leading-relaxed">
              {total} questions this interview might throw at you. Practise till they&apos;re boring and you sound like a co-founder.
            </p>
          </div>
        </div>
      </div>

      <QuestionBank jobId={jobId} company={ctx.job.company_name} />

      {/* PAGE FOOTER NAVIGATION */}
      <nav aria-label="Step navigation" className="w-full pt-space-xl pb-space-xl mt-space-md flex items-center justify-between flex-wrap gap-space-md">
        <Link
          className="flex items-center gap-space-xs text-on-surface hover:text-lime font-title-md text-title-md transition-colors px-space-md py-space-sm rounded-full hover:bg-card-dark"
          href={stepHref(jobId, "company")}
        >
          <span aria-hidden className="material-symbols-outlined text-[20px]">arrow_back</span>
          <span>Back: Company Prep</span>
        </Link>
        <div className="flex items-center gap-space-md flex-wrap justify-end">
          <span className="font-body-sm text-body-sm text-outline hidden sm:inline-block">
            Step 3 of 5 {done ? "Complete" : "In progress"} • {remaining} questions remaining in bucket
          </span>
          <StitchMarkDone jobId={jobId} step="questions" done={done} label="I've practised" doneLabel="Questions done" />
          <Link
            className="flex items-center gap-space-xs bg-lime text-ink font-title-md text-title-md px-space-lg py-space-sm rounded-full shadow-[2px_2px_0px_#000000] hover:bg-primary-fixed-dim transition-all active:scale-[0.98]"
            href={stepHref(jobId, "interview")}
          >
            <span>Next: Mock interview</span>
            <span aria-hidden className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
