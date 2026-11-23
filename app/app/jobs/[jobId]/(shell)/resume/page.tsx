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
  return { title: await stepTitle(jobId, "Résumé") };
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
          <div className="inline-flex items-center gap-2 bg-surface-container-high px-space-md py-1.5 rounded-full flex-wrap">
            <span aria-hidden className="w-2 h-2 rounded-full bg-lime animate-pulse"></span>
            <span className="font-label-caps text-label-caps uppercase text-lime tracking-widest">STEP 1 OF 5 • RÉSUMÉ OPTIMIZER</span>
            <span aria-hidden className="text-outline text-xs">/</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant font-semibold uppercase">
              {company} ({role})
            </span>
          </div>
          <div className="flex items-center gap-space-sm">
            <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider">VERSION:</span>
            <span className="bg-card-dark text-on-surface px-space-sm py-1 rounded font-body-sm text-xs font-bold">{ready ? "V1_TAILORED.PDF" : "NOT_TAILORED_YET"}</span>
          </div>
        </div>
        {/* Hero Title Block */}
        <div className="relative bg-surface-container-low border-2 border-primary/30 hover:border-primary p-6 rounded-2xl shadow-[0_6px_0_0_#000000] hover:shadow-[0_8px_24px_rgba(0,0,0,0.8)] transition-all duration-200 hover:-translate-y-1.5 flex flex-col gap-4 overflow-hidden group">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-sticker-label text-[12px] bg-pink text-ink px-3 py-1 rounded shadow-[0_2px_0_0_#000000] uppercase font-bold tracking-wider -rotate-1 inline-block">UNFILTERED TRUTH ENGINE</span>
            <span className="font-label-caps text-[11px] text-outline uppercase tracking-widest font-mono">• CINEMA-GRADE RÉSUMÉ OPTIMIZER</span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-6 w-full">
                <h1 className="font-headline-lg text-[28px] md:text-[34px] lg:text-[40px] leading-tight uppercase tracking-tight text-primary font-bold">
                  MAKEOVER,{" "}
                  <span className="bg-lime text-ink px-2.5 py-0.5 rounded border-2 border-ink shadow-[0_3px_0_0_#000000] inline-block -rotate-1 align-middle ml-1 mr-1.5 text-[26px] md:text-[32px] lg:text-[38px]">
                    NOT A FAKE-OVER.
                  </span>
                </h1>
                <div className="border-2 border-dashed border-primary text-primary px-5 py-2.5 rounded-xl -rotate-3 transition-transform hover:rotate-0 hover:scale-105 cursor-default inline-flex flex-col items-center bg-primary/10 drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] flex-shrink-0 ml-auto">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span className="text-[9px] tracking-widest uppercase font-bold font-mono text-primary">★ OFFICIAL VERIFIED ★</span>
                  </div>
                  <span className="font-headline-md text-[22px] leading-none text-primary tracking-tight font-extrabold uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">ZERO FAKE FACTS.</span>
                  <div className="flex items-center justify-between w-full border-t border-primary/40 mt-1.5 pt-1 gap-3">
                    <span className="text-[8px] font-mono tracking-widest font-bold uppercase text-primary">PANEL-PROOF</span>
                    <span className="text-[8px] font-mono tracking-widest font-bold uppercase text-primary">100% FACTUAL</span>
                  </div>
                </div>
              </div>
              <p className="font-body-lg text-[16px] text-on-surface-variant leading-relaxed font-normal max-w-3xl mt-4">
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
        {ready && <StitchMarkDone jobId={jobId} step="resume" done={ctx.progress.resume === "done"} label="Looks good" doneLabel="Résumé done" />}
      </StitchStepFooter>
    </div>
  );
}
