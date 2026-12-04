import { AppShell } from "@/components/app/AppShell";
import { requireActiveJob, toChromeJobs } from "@/lib/data";

export default async function JobShellLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  const ctx = await requireActiveJob(jobId);
  const [current] = toChromeJobs([ctx.job]);
  return (
    <AppShell
      userName={ctx.profile.full_name || "Star"}
      jobs={toChromeJobs(ctx.jobs)}
      current={{
        job: current,
        progress: ctx.progress,
        scorecardUnlocked: ctx.scorecardUnlocked,
        readiness: ctx.readiness.percent,
      }}
    >
      {children}
    </AppShell>
  );
}
