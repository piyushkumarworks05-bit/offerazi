import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { loadStep, stepTitle } from "@/lib/data";
import { PREP_STEPS, STEP_META, nextUnfinished, premiereLabel, stepHref, stepNumber, type Step } from "@/lib/steps";
import { readChoices, type MissingSkill } from "@/lib/resume-core";
import { createClient } from "@/lib/supabase/server";
import { readScorecard } from "@/lib/interview-server";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Overview") };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default async function OverviewPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "overview");
  const { job, readiness, progress, scorecardUnlocked } = ctx;
  const first = (ctx.profile.full_name || "Star").split(" ")[0];
  const next = nextUnfinished(progress, scorecardUnlocked);
  const premiere = premiereLabel(job.interview_date);
  const roundsDone = Number(ctx.round1Done) + Number(ctx.round2Done);
  const company = job.company_name || "the company";
  const allDone = PREP_STEPS.every((s) => progress[s] === "done");

  const supabase = await createClient();
  const [{ data: bank }, { data: resume }, { data: brief }] = await Promise.all([
    supabase.from("questions").select("id, practised, weak").eq("job_id", jobId).order("sort", { ascending: true }),
    supabase
      .from("resume_results")
      .select("status, ats_before, ats_after, missing_skills, accepted, rejected, answers, skill_choices")
      .eq("job_id", jobId)
      .maybeSingle(),
    supabase.from("company_briefs").select("status").eq("job_id", jobId).maybeSingle(),
  ]);

  // Questions: the row goes straight to the first weak spot when there is one.
  const questions = bank ?? [];
  const practised = questions.filter((q) => q.practised).length;
  const totalQuestions = questions.length;
  const weakQuestions = questions.filter((q) => q.weak);
  const questionsHref = weakQuestions[0] ? `${stepHref(jobId, "questions")}?q=${weakQuestions[0].id}` : stepHref(jobId, "questions");

  // Resume: real ATS numbers and the JD skills the CV still doesn't show.
  const tailored = resume?.status === "done";
  const skillChoices = resume ? readChoices(resume).skills : {};
  const weakSkills = tailored ? ((resume.missing_skills ?? []) as unknown as MissingSkill[]).filter((m) => skillChoices[m.skill] !== "have") : [];
  const atsBefore = resume?.ats_before ?? 0;
  const atsAfter = resume?.ats_after ?? 0;

  // Latest scored mock round: the same stored overall the scorecard and receipt show.
  const lastRound = ctx.completedInterviews[0] ?? null;
  const { data: scRow } = lastRound ? await supabase.from("scorecards").select("*").eq("interview_id", lastRound.id).maybeSingle() : { data: null };
  const sc = scRow ? readScorecard(scRow) : null;

  /* ---------- Next up: one card, one main button ---------- */
  const nextCopy: Record<Exclude<Step, "overview">, { title: string; body: string }> = {
    resume: {
      title: "Tailor your resume for this job",
      body: "We match your CV to the job post and suggest the changes worth making. About 10 minutes.",
    },
    company: {
      title: `Read the ${company} brief`,
      body: "What they do, who they hire and what to bring up in the room. About 6 minutes.",
    },
    questions: {
      title: weakQuestions.length > 0 ? "Re-do your weak answers" : "Practise the likely questions",
      body:
        totalQuestions === 0
          ? `Likely ${company} questions from the job post, your CV and their website.`
          : weakQuestions.length > 0
            ? `${plural(weakQuestions.length, "answer")} scored under 6/10. Answer again out loud until you beat them.`
            : `${totalQuestions} likely questions, ${practised} practised so far. Answer out loud and get a score for each.`,
    },
    interview: {
      title: allDone ? "Everything's done. Run another round?" : ctx.round1Done ? "Do mock Round 2 (HR)" : "Do your first mock interview",
      body: allDone
        ? "Retake any round to sharpen your answers before the real thing."
        : ctx.round1Done
          ? "Naisha asks the HR questions: you, your goals and why this company. About 20 minutes."
          : "Naisha asks role questions out loud and scores every answer. About 20 minutes.",
    },
    scorecard: {
      title: "Read your scorecard",
      body: "Your scores from the mock round and the three things to fix first.",
    },
  };
  const nextStepKey = next as Exclude<Step, "overview">;
  const nextN = stepNumber(next);
  const nextLabel = STEP_META[next].label;
  const nextButton = allDone
    ? "Start a mock round"
    : `${progress[next] === "in_progress" ? "Continue" : "Start"} step ${nextN}: ${nextLabel}`;

  /* ---------- Checklist: every step, plain status, real numbers ---------- */
  type Row = { step: Exclude<Step, "overview">; href: string; detail: React.ReactNode; testId?: string };
  const rows: Row[] = [
    {
      step: "resume",
      href: stepHref(jobId, "resume"),
      detail: tailored ? (
        <>
          ATS {atsBefore} → <span data-testid="overview-card-fact_check">{atsAfter}</span> ·{" "}
          <span data-testid="overview-card-warning">{weakSkills.length}</span> {weakSkills.length === 1 ? "skill" : "skills"} to show
        </>
      ) : (
        "Match your CV to this job post"
      ),
    },
    {
      step: "company",
      href: stepHref(jobId, "company"),
      detail: brief?.status === "done" ? "Brief ready · about 6 min read" : `What ${company} does and wants`,
    },
    {
      step: "questions",
      href: questionsHref,
      testId: "questions-card",
      detail:
        totalQuestions === 0
          ? "Likely questions from the job post"
          : weakQuestions.length > 0
            ? `${plural(weakQuestions.length, "weak spot")} to redo · ${practised} of ${totalQuestions} practised`
            : `${totalQuestions} likely questions · ${practised} practised`,
    },
    {
      step: "interview",
      href: stepHref(jobId, "interview"),
      detail: `${roundsDone} of 2 rounds done · Round 1 role, Round 2 HR`,
    },
    {
      step: "scorecard",
      href: stepHref(jobId, "scorecard"),
      detail: sc ? `Last score ${sc.overall.toFixed(1)}/10` : "Unlocks after your first mock round",
    },
  ];

  const statusOf = (s: Exclude<Step, "overview">) => {
    if (s === "scorecard" && !scorecardUnlocked) return { label: "Locked", done: false };
    if (progress[s] === "done") return { label: "Done", done: true };
    if (progress[s] === "in_progress") return { label: "In progress", done: false };
    return { label: "Not started", done: false };
  };

  return (
    <div className="mx-auto w-full max-w-content pb-16">
      <PageHeader
        step="overview"
        className="mb-8"
        title={readiness.percent >= 80 ? <>{first}, you&apos;re nearly camera-ready.</> : <>{first}, let&apos;s get you camera-ready.</>}
        sub={`${job.role_title || "Your role"} at ${company} · ${premiere ?? "Interview date not set"}`}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Next up: the screen's one highlighted card and its one main button. */}
        <section aria-labelledby="next-up-title" className="relative overflow-hidden rounded-panel border-2 border-action bg-panel p-6 sm:p-8">
          <div className="min-[1400px]:pr-[200px]">
            <p className="text-caption font-semibold text-muted">
              Next up · {allDone ? "All 5 steps done" : `Step ${nextN} of 5`}
            </p>
            <h2 id="next-up-title" className="mt-2 text-h2 text-pretty text-fg-strong">
              {nextCopy[nextStepKey].title}
            </h2>
            <p className="mt-2 max-w-[460px] text-body-l text-pretty text-fg">{nextCopy[nextStepKey].body}</p>
            <div className="mt-6">
              <ButtonLink href={stepHref(jobId, next)} size="lg" iconRight="arrow_forward" className="h-auto! min-h-control-lg max-w-full whitespace-normal! py-3 text-left leading-tight!">
                {nextButton}
              </ButtonLink>
            </div>
          </div>

          {/* The one theatrical moment: a clapperboard beside the text, never over it. */}
          <div aria-hidden className="pointer-events-none absolute right-8 top-8 hidden h-[132px] w-[168px] -rotate-6 min-[1400px]:block motion-reduce:rotate-0">
            <div className="h-8 rounded-t-[8px]" style={{ background: "repeating-linear-gradient(135deg,#0f1210 0 16px,#f6efe2 16px 32px)" }} />
            <div className="flex h-[100px] flex-col justify-center rounded-b-[8px] bg-paper px-4 text-on-paper">
              <p className="font-anton text-[22px] uppercase leading-6">{allDone ? "That's a wrap" : `Scene ${nextN}`}</p>
              <p className="text-caption">Take 1 · {nextLabel}</p>
            </div>
          </div>
        </section>

        {/* Readiness: one number, one bar, one line about the mock round. */}
        <section aria-labelledby="readiness-title" className="rounded-panel border border-line bg-panel p-6">
          <p id="readiness-title" className="text-caption font-semibold text-muted">
            Readiness
          </p>
          <p className="mt-2 font-unbounded text-[48px] font-bold leading-[52px] text-fg-strong tabular-nums" data-testid="overview-readiness">
            {readiness.percent}%
          </p>
          <div
            className="mt-3 h-2 rounded-full bg-card-3"
            role="progressbar"
            aria-label="Readiness"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={readiness.percent}
          >
            <div className="h-2 rounded-full bg-action" style={{ width: `${readiness.percent}%` }} />
          </div>
          <p className="mt-4 text-body text-muted" data-testid="overview-mock">
            {sc && lastRound ? (
              <>
                Last mock: Round {lastRound.round} · <span className="font-semibold text-fg-strong tabular-nums" data-testid="overview-overall">{sc.overall.toFixed(1)}</span>/10
              </>
            ) : (
              "Mock interview: No mock round scored yet."
            )}
          </p>
        </section>
      </div>

      {/* Quiet checklist: every step, its real numbers and a plain status. */}
      <nav aria-label="Prep steps" className="mt-6 overflow-hidden rounded-panel border border-line bg-panel">
        <ol>
          {rows.map((r, i) => {
            const st = statusOf(r.step);
            const n = stepNumber(r.step);
            return (
              <li key={r.step} className={i ? "border-t border-line" : ""}>
                <Link
                  href={r.href}
                  data-testid={r.testId}
                  className="group flex min-h-14 items-center gap-4 px-4 py-3 transition-colors duration-fast ease-standard hover:bg-card-2 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-focus sm:px-6"
                >
                  <span
                    aria-hidden
                    className={
                      "grid size-6 shrink-0 place-items-center rounded-full text-caption font-semibold " +
                      (st.done ? "bg-action text-on-action" : "border border-muted text-muted")
                    }
                  >
                    {st.done ? <span className="material-symbols-outlined icon-sm">check</span> : n}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-4">
                    <span className="text-body font-semibold text-fg-strong sm:w-40 sm:shrink-0">
                      <span className="sr-only">Step {n}: </span>
                      {STEP_META[r.step].label}
                    </span>
                    <span className="min-w-0 text-body text-muted [overflow-wrap:anywhere]">{r.detail}</span>
                  </span>
                  <span className={"shrink-0 text-caption " + (st.done ? "font-semibold text-fg-strong" : "text-muted")}>{st.label}</span>
                  <span className="material-symbols-outlined icon-md shrink-0 text-muted transition-transform duration-fast ease-standard group-hover:translate-x-0.5" aria-hidden>
                    chevron_right
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
