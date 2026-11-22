"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";
import { isStep, type StepStatus } from "@/lib/steps";

/** Moves a step forward. "in_progress" never overwrites "done". RLS checks ownership. */
export async function setStepStatus(jobId: string, step: string, status: StepStatus) {
  const user = await getUser();
  if (!user || !isStep(step)) return { ok: false as const, message: "Please log in again." };
  const supabase = await createClient();
  let query = supabase
    .from("job_progress")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("job_id", jobId)
    .eq("step", step);
  if (status === "in_progress") query = query.eq("status", "not_started");
  const { error } = await query;
  if (error) return { ok: false as const, message: "Couldn't save your progress. Try again." };
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return { ok: true as const };
}
