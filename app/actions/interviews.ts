"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";

/** Saves a finished mock round and marks the Mock interview step done. RLS checks ownership. */
export async function completeInterview(jobId: string, round: number, durationSec: number) {
  const user = await getUser();
  if (!user) return { ok: false as const, message: "Please log in again." };
  if (round !== 1 && round !== 2) return { ok: false as const, message: "Unknown round." };
  const seconds = Math.max(0, Math.min(60 * 60, Math.round(durationSec)));
  const supabase = await createClient();
  const endedAt = new Date();
  const { error } = await supabase.from("interviews").insert({
    job_id: jobId,
    round,
    status: "completed",
    started_at: new Date(endedAt.getTime() - seconds * 1000).toISOString(),
    ended_at: endedAt.toISOString(),
    duration_sec: seconds,
  });
  if (error) return { ok: false as const, message: "Couldn't save this round. Try again." };
  await supabase
    .from("job_progress")
    .update({ status: "done", updated_at: endedAt.toISOString() })
    .eq("job_id", jobId)
    .eq("step", "interview");
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return { ok: true as const };
}
