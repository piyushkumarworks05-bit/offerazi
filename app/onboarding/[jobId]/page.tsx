import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { createClient, getUser } from "@/lib/supabase/server";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: "Setting up your prep" };

export default async function OnboardingPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=/onboarding/${jobId}`);
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) notFound();
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("id, role_title, company_name, interview_date, status, cv_path")
    .eq("id", jobId)
    .maybeSingle();
  if (!job) notFound();
  if (job.status !== "onboarding") redirect(`/app/jobs/${jobId}/overview`);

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
        />
      </main>
    </div>
  );
}
