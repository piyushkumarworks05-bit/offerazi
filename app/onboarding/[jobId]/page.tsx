import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { createClient, getUser } from "@/lib/supabase/server";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: "Setting up your prep" };

// Step 3 reads the CV and runs the AI résumé edit, which can take a minute or two.
export const maxDuration = 300;

export default async function OnboardingPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/onboarding/${jobId}`);
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) notFound();
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id, role_title, company_name, interview_date, status, cv_path, cv_status")
    .eq("id", jobId)
    .maybeSingle();
  if (!job) notFound();
  if (job.status !== "onboarding") redirect(`/app/jobs/${jobId}/overview`);
  const { data: resume } = await supabase.from("resume_results").select("status").eq("job_id", jobId).maybeSingle();
  // Came back after a refresh mid-build: go straight to step 3 and carry on.
  const buildStarted = job.cv_status !== "pending" || (resume?.status ?? "pending") !== "pending";

  const cvName = job.cv_path ? (job.cv_path.endsWith(".docx") ? "Your CV (DOCX)" : "Your CV (PDF)") : "Your CV";
  return (
    <div className="relative flex min-h-dvh flex-col bg-bg">
      <div className="sunburst pointer-events-none fixed inset-0 opacity-30" aria-hidden />
      <PublicHeader right={<span className="font-mono text-xs font-bold text-muted">PRE-PRODUCTION</span>} />
      <main id="main" className="relative flex-1">
        <Onboarding
          jobId={job.id}
          initialRole={job.role_title}
          initialCompany={job.company_name}
          initialDate={job.interview_date}
          cvLabel={cvName}
          resumeAtBuild={buildStarted}
        />
      </main>
    </div>
  );
}
