import type { Metadata } from "next";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { BottomBar, nextStepAction } from "@/components/app/BottomBar";
import { PageHeader } from "@/components/app/PageHeader";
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
    <div className="mx-auto flex w-full max-w-content flex-col">
      <PageHeader
        step="resume"
        title="Makeover, not a fake-over."
        sub={`Changes for ${role || "this role"} at ${company || "this company"}. Every line stays true to your own CV.`}
      />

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

      <BottomBar
        jobId={jobId}
        step="resume"
        next={nextStepAction(jobId, "resume", ctx.scorecardUnlocked)}
        nextVariant={ready ? "primary" : "secondary"}
        middle={ready && <StitchMarkDone jobId={jobId} step="resume" done={ctx.progress.resume === "done"} label="Looks good" doneLabel="Resume done" />}
      />
    </div>
  );
}
