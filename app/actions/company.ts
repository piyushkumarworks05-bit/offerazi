"use server";

import { revalidatePath } from "next/cache";
import { runBrief } from "@/lib/company";
import type { StepResult } from "@/lib/resume";
import { normaliseUrl } from "@/lib/site";
import { createClient, getUser } from "@/lib/supabase/server";

const SESSION_MESSAGE = "Your session ended. Please log in again.";
const SESSION_ENDED: StepResult = { ok: false, message: SESSION_MESSAGE, reason: "other" };
const isId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

/** "Company intel": reads the company's website and writes the cited brief. */
export async function briefCompany(jobId: string, opts: { again?: boolean } = {}): Promise<StepResult> {
  const user = await getUser();
  if (!user || !isId(jobId)) return SESSION_ENDED;
  const supabase = await createClient();
  const res = await runBrief(supabase, jobId, { force: opts.again });
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return res;
}

/** Points the job at a different company website (the brief is then written again). */
export async function changeCompanyUrl(jobId: string, url: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await getUser();
  if (!user || !isId(jobId)) return { ok: false, message: SESSION_MESSAGE };
  const clean = normaliseUrl(url);
  if (!clean || clean.length > 300) return { ok: false, message: "That doesn't look like a website address. Try something like acme.com." };
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").update({ company_url: clean }).eq("id", jobId);
  if (error) return { ok: false, message: "We couldn't save that address. Try again." };
  await supabase.from("company_briefs").update({ status: "pending", error: null }).eq("job_id", jobId);
  return { ok: true };
}

/** Saves the pop-quiz score (0–5). */
export async function saveQuizScore(jobId: string, score: number): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await getUser();
  if (!user || !isId(jobId)) return { ok: false, message: SESSION_MESSAGE };
  if (!Number.isInteger(score) || score < 0 || score > 5) return { ok: false, message: "That score didn't look right." };
  const supabase = await createClient();
  const { error } = await supabase.from("company_briefs").update({ quiz_score: score }).eq("job_id", jobId).eq("status", "done");
  if (error) return { ok: false, message: "We couldn't save your score. Try again." };
  revalidatePath(`/app/jobs/${jobId}/company`);
  return { ok: true };
}
