import type { Metadata } from "next";
import { MarkDone } from "@/components/app/MarkDone";
import { PageFooter } from "@/components/app/PageFooter";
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
  return { title: await stepTitle(jobId, "Résumé") };
}

export default async function ResumePage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "resume");
  const supabase = await createClient();
  const { data: row } = await supabase.from("resume_results").select("*").eq("job_id", jobId).maybeSingle();
  const ready = row?.status === "done";
  const result = ready && row ? readResult(row) : null;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        kicker={`Step 2 · ${ctx.job.role_title} · ${ctx.job.company_name}`}
        title="The final cut"
        sub="Your CV, re-edited for this job. Nothing invented: every change uses facts already in your CV."
        aside={ready ? <MarkDone jobId={jobId} step="resume" done={ctx.progress.resume === "done"} label="Looks good" doneLabel="Résumé done" /> : undefined}
      />

      {result && row ? (
        <ResumeReview
          jobId={jobId}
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

      <PageFooter jobId={jobId} step="resume" scorecardUnlocked={ctx.scorecardUnlocked} />
    </div>
  );
}
