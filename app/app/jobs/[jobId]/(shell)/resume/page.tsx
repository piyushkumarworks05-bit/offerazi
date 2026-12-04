import type { Metadata } from "next";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { StitchStepFooter } from "@/components/stitch/StitchStepFooter";
import { loadStep, stepTitle } from "@/lib/data";
import { readResult } from "@/lib/resume";
import { createClient } from "@/lib/supabase/server";
import { ResumeReview } from "./ResumeReview";
import { TailorPanel } from "./TailorPanel";

// Tailoring can take a minute or two with a large CV.
export const maxDuration = 300;

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Resume") };
}

export default async function ResumePage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "resume");
  const supabase = await createClient();
  const { data: row } = await supabase.from("resume_results").select("*").eq("job_id", jobId).maybeSingle();
  const ready = row?.status === "done";
  const result = ready && row ? readResult(row) : null;
  const company = ctx.job.company_name;
  const role = ctx.job.role_title;

  return (
    <div className="flex flex-col w-full">
      {/* Top Progress & Hero Banner */}
      <div className="flex flex-col gap-space-lg mb-space-xl">
        {/* Breadcrumb / Stage Tracker Pill */}
        <div className="flex items-center justify-between flex-wrap gap-space-sm">
          <div className="inline-flex items-center gap-2 bg-surface-container-high px-space-md py-2 rounded-full flex-wrap">
            <span aria-hidden className="w-2 h-2 rounded-full bg-lime animate-pulse"></span>
            <span className="font-label-caps text-label-caps uppercase text-lime-fg tracking-caps">STEP 1 OF 5 • RESUME OPTIMIZER</span>
            <span aria-hidden className="text-outline text-xs">/</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase">
              {company} ({role})
            </span>
          </div>
          <div className="flex items-center gap-space-sm">
            <span className="font-label-caps text-label-caps text-outline uppercase tracking-caps">VERSION:</span>
            <span className="bg-card-dark text-on-surface px-space-sm py-1 rounded font-body-sm text-xs font-bold">{ready ? "V1_TAILORED.PDF" : "NOT_TAILORED_YET"}</span>
          </div>
        </div>
        {/* Hero Title Block */}
        <div className="relative bg-surface-container-low border-2 border-primary-edge/30 hover:border-primary-edge p-6 rounded-2xl shadow-[0_6px_0_0_var(--c-shadow)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.8)] transition-all duration-fast hover:-translate-y-1.5 flex flex-col gap-4 overflow-hidden group">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-sticker-label text-xs bg-pink text-ink-fg px-3 py-1 rounded shadow-[0_2px_0_0_var(--c-shadow)] uppercase font-bold tracking-caps -rotate-1 inline-block">UNFILTERED TRUTH ENGINE</span>
            <span className="font-label-caps text-xs text-outline uppercase tracking-caps font-mono">• CINEMA-GRADE RESUME OPTIMIZER</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-6 w-full">
                <h1 className="font-headline-lg text-h1 leading-tight uppercase tracking-tight text-primary-fg font-bold">
                  MAKEOVER,{" "}
                  <span className="bg-lime text-ink-fg px-3 py-1 rounded border-2 border-ink-edge shadow-[0_3px_0_0_var(--c-shadow)] inline-block -rotate-1 align-middle ml-1 mr-2 text-3xl md:text-3xl lg:text-5xl">
                    NOT A FAKE-OVER.
                  </span>
                </h1>
                <div className="border-2 border-dashed border-primary-edge text-primary-fg px-6 py-3 rounded-xl -rotate-3 transition-transform hover:rotate-0 hover:scale-105 cursor-default inline-flex flex-col items-center bg-primary/10 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] flex-shrink-0 ml-auto">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-xs tracking-caps uppercase font-bold font-mono text-primary-fg">★ OFFICIAL VERIFIED ★</span>
                  </div>
                  <span className="font-headline-md text-xl leading-none text-primary-fg tracking-tight font-extrabold uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">ZERO FAKE FACTS.</span>
                  <div className="flex items-center justify-between w-full border-t border-primary-edge/40 mt-2 pt-1 gap-3">
                    <span className="text-xs font-mono tracking-caps font-bold uppercase text-primary-fg">PANEL-PROOF</span>
                    <span className="text-xs font-mono tracking-caps font-bold uppercase text-primary-fg">100% FACTUAL</span>
                  </div>
                </div>
              </div>
              <p className="font-body-lg text-base text-on-surface-variant leading-relaxed font-normal max-w-3xl mt-4">
                We rewrite. We don’t invent. Every single bullet stays 100% faithful to your raw career footage—just re-graded for box-office impact.
              </p>
            </div>
          </div>
        </div>
      </div>

      {result && row ? (
        <ResumeReview
          jobId={jobId}
          company={company}
          role={role}
          sections={result.sections}
          keywords={result.keywords}
          changes={result.changes}
          missing={result.missing}
          initialChoices={result.choices}
          seniorityFit={row.seniority_fit}
          audit={result.audit}
        />
      ) : (
        <TailorPanel
          jobId={jobId}
          status={row?.status === "running" ? "running" : row?.status === "failed" ? "failed" : "pending"}
          error={ctx.job.cv_status === "failed" ? ctx.job.cv_error : (row?.error ?? null)}
          cvFailed={ctx.job.cv_status === "failed"}
        />
      )}

      <StitchStepFooter jobId={jobId} step="resume" scorecardUnlocked={ctx.scorecardUnlocked}>
        {ready && <StitchMarkDone jobId={jobId} step="resume" done={ctx.progress.resume === "done"} label="Looks good" doneLabel="Resume done" />}
      </StitchStepFooter>
    </div>
  );
}
