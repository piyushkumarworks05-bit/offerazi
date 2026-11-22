"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";
import { ensureCvText, runTailoring, saveChoices, type StepResult } from "@/lib/resume";
import type { Choices } from "@/lib/resume-core";

const SESSION_MESSAGE = "Your session ended. Please log in again.";
const SESSION_ENDED: StepResult = { ok: false, message: SESSION_MESSAGE, reason: "other" };
const isId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

/** Onboarding "CV read": extracts the CV text (no AI). */
export async function readCv(jobId: string): Promise<StepResult> {
  const user = await getUser();
  if (!user || !isId(jobId)) return SESSION_ENDED;
  const supabase = await createClient();
  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).maybeSingle();
  if (!job) return { ok: false, message: "We couldn't find this job.", reason: "other" };
  const res = await ensureCvText(supabase, job);
  return res.ok ? { ok: true } : res;
}

/** "Résumé tailored": runs the AI edit (reads the CV first if needed). */
export async function tailorResume(jobId: string, opts: { again?: boolean } = {}): Promise<StepResult> {
  const user = await getUser();
  if (!user || !isId(jobId)) return SESSION_ENDED;
  const supabase = await createClient();
  const res = await runTailoring(supabase, jobId, { force: opts.again });
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return res;
}

/** Accept / reject / answers / skill confirmations, saved as the user clicks. */
export async function saveResumeChoices(jobId: string, choices: Choices): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await getUser();
  if (!user || !isId(jobId)) return { ok: false, message: SESSION_MESSAGE };
  const supabase = await createClient();
  const res = await saveChoices(supabase, jobId, choices);
  if (res.ok) revalidatePath(`/app/jobs/${jobId}/overview`);
  return res;
}

/** After the browser uploads a new CV to the user's own folder: point the job at it and start over. */
export async function replaceCv(jobId: string, newPath: string): Promise<StepResult> {
  const user = await getUser();
  if (!user || !isId(jobId)) return SESSION_ENDED;
  if (!new RegExp(`^${user.id}/[0-9a-f-]{36}\\.(pdf|docx)$`).test(newPath)) {
    return { ok: false, message: "That upload didn't work. Try again.", reason: "other" };
  }
  const supabase = await createClient();
  const { data: job } = await supabase.from("jobs").select("cv_path").eq("id", jobId).maybeSingle();
  if (!job) return { ok: false, message: "We couldn't find this job.", reason: "other" };
  const { error } = await supabase
    .from("jobs")
    .update({ cv_path: newPath, cv_text: null, cv_status: "pending", cv_error: null })
    .eq("id", jobId);
  if (error) return { ok: false, message: "We couldn't save your new CV. Try again.", reason: "other" };
  if (job.cv_path && job.cv_path !== newPath) await supabase.storage.from("cvs").remove([job.cv_path]);
  await supabase.from("resume_results").update({ status: "pending", error: null }).eq("job_id", jobId);
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return { ok: true };
}
