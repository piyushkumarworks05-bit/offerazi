import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient, getUser } from "@/lib/supabase/server";
import { STEPS, isStep, readiness, type ProgressMap, type StepStatus } from "@/lib/steps";
import type { JobRow, ProfileRow } from "@/lib/database.types";

export type JobSummary = Pick<JobRow, "id" | "company_name" | "role_title" | "status" | "interview_date" | "created_at">;

/** The signed-in user + profile + job list. Redirects to /login if signed out. */
export const getViewer = cache(async (next = "/app") => {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const supabase = await createClient();
  const [{ data: profile }, { data: jobs }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("jobs")
      .select("id, company_name, role_title, status, interview_date, created_at")
      .neq("status", "archived")
      .order("created_at", { ascending: false }),
  ]);
  const fallbackName = (user.user_metadata?.full_name as string | undefined) ?? user.email?.split("@")[0] ?? "Star";
  const safeProfile: ProfileRow = profile ?? {
    id: user.id,
    full_name: fallbackName,
    phone: null,
    look: "filmi",
    onboarded: false,
    created_at: new Date().toISOString(),
  };
  return { user, profile: safeProfile, jobs: (jobs ?? []) as JobSummary[] };
});

export type JobContext = Awaited<ReturnType<typeof getJobContext>>;

/** Everything the job shell needs: the job, step progress, interviews and readiness. */
export const getJobContext = cache(async (jobId: string) => {
  const viewer = await getViewer(`/app/jobs/${jobId}/overview`);
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) notFound();
  const supabase = await createClient();
  const [{ data: job }, { data: progressRows }, { data: interviews }] = await Promise.all([
    supabase.from("jobs").select("*").eq("id", jobId).maybeSingle(),
    supabase.from("job_progress").select("step, status").eq("job_id", jobId),
    supabase
      .from("interviews")
      .select("id, round, status, duration_sec, ended_at, created_at")
      .eq("job_id", jobId)
      .order("created_at", { ascending: false }),
  ]);
  if (!job) notFound();

  const progress = Object.fromEntries(STEPS.map((s) => [s, "not_started"])) as ProgressMap;
  for (const row of progressRows ?? []) {
    if (isStep(row.step)) progress[row.step] = row.status as StepStatus;
  }
  const completed = (interviews ?? []).filter((i) => i.status === "completed");
  const round1Done = completed.some((i) => i.round === 1);
  const round2Done = completed.some((i) => i.round === 2);
  const scorecardUnlocked = completed.length > 0;

  return {
    ...viewer,
    job,
    progress,
    interviews: interviews ?? [],
    completedInterviews: completed,
    round1Done,
    round2Done,
    scorecardUnlocked,
    readiness: readiness({ progress, round1Done, round2Done }),
  };
});

/** Loads the job and bounces to onboarding if it isn't finished yet. */
export async function requireActiveJob(jobId: string) {
  const ctx = await getJobContext(jobId);
  if (ctx.job.status === "onboarding") redirect(`/onboarding/${jobId}`);
  return ctx;
}

export function toChromeJobs(jobs: JobSummary[]) {
  return jobs.map((j) => ({
    id: j.id,
    company: j.company_name,
    role: j.role_title,
    status: j.status,
    interviewDate: j.interview_date,
  }));
}

/** Opening a step marks it in progress (never downgrades "done"). */
export async function markOpened(jobId: string, step: string, current: string) {
  if (current !== "not_started") return;
  const supabase = await createClient();
  await supabase
    .from("job_progress")
    .update({ status: "in_progress", updated_at: new Date().toISOString() })
    .eq("job_id", jobId)
    .eq("step", step)
    .eq("status", "not_started");
}

/** Shared loader for a prep-step page: job context + "opened" tracking. */
export async function loadStep(jobId: string, step: string) {
  const ctx = await requireActiveJob(jobId);
  if (isStep(step)) await markOpened(jobId, step, ctx.progress[step]);
  return ctx;
}

/** "Resume · Acme" style page title. */
export async function stepTitle(jobId: string, label: string) {
  try {
    const ctx = await getJobContext(jobId);
    return `${label} · ${ctx.job.company_name}`;
  } catch {
    return label;
  }
}

/** Viewing an unlocked scorecard counts as finishing that step. */
export async function markViewedDone(jobId: string, step: string, current: string) {
  if (current === "done") return;
  const supabase = await createClient();
  await supabase
    .from("job_progress")
    .update({ status: "done", updated_at: new Date().toISOString() })
    .eq("job_id", jobId)
    .eq("step", step);
}
