"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";
import { PLANS, type Round } from "@/lib/interview";
import { cleanTranscript, drillFix, nextTurn, scoreRound } from "@/lib/interview-server";
import type { Json } from "@/lib/database.types";

const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const fail = (message: string) => ({ ok: false as const, message });

/** Opens a new round. Any round left half-done on this job is marked abandoned first. */
export async function startInterview(jobId: string, round: number) {
  const user = await getUser();
  if (!user) return fail("Please log in again.");
  if (!isId(jobId)) return fail("Unknown job.");
  if (round !== 1 && round !== 2) return fail("Unknown round.");
  const supabase = await createClient();
  await supabase.from("interviews").update({ status: "abandoned", ended_at: new Date().toISOString() }).eq("job_id", jobId).eq("status", "in_progress");
  const plan = PLANS[round as Round].map((s) => ({ title: s.title, mins: s.mins }));
  const { data, error } = await supabase
    .from("interviews")
    .insert({ job_id: jobId, round, status: "in_progress", started_at: new Date().toISOString(), plan: plan as unknown as Json, transcript: [] })
    .select("id")
    .single();
  if (error || !data) return fail("Couldn't start the round. Try again.");
  return { ok: true as const, id: data.id };
}

/** Saves the transcript so far and returns Naisha's next line. */
export async function takeTurn(interviewId: string, transcript: unknown, elapsedSec: number) {
  const user = await getUser();
  if (!user) return fail("Please log in again.");
  if (!isId(interviewId)) return fail("Unknown round.");
  const clean = cleanTranscript(transcript);
  if (!clean) return fail("That answer didn't save. Try again.");
  const supabase = await createClient();
  return nextTurn(supabase, interviewId, clean, Math.max(0, Number(elapsedSec) || 0));
}

/**
 * Ends the round: saves the transcript, marks the step done and scores it.
 * With no answers at all, the round is dropped (nothing to score).
 */
export async function endInterview(jobId: string, interviewId: string, transcript: unknown, durationSec: number) {
  const user = await getUser();
  if (!user) return fail("Please log in again.");
  if (!isId(jobId) || !isId(interviewId)) return fail("Unknown round.");
  const clean = cleanTranscript(transcript);
  if (!clean) return fail("Couldn't save this round. Try again.");
  const supabase = await createClient();
  const seconds = Math.max(0, Math.min(60 * 60, Math.round(Number(durationSec) || 0)));
  const now = new Date().toISOString();
  const answered = clean.some((t) => t.who === "you");

  const { error } = await supabase
    .from("interviews")
    .update({ status: answered ? "completed" : "abandoned", ended_at: now, duration_sec: seconds, transcript: clean as unknown as Json })
    .eq("id", interviewId)
    .eq("job_id", jobId);
  if (error) return fail("Couldn't save this round. Try again.");
  if (!answered) {
    revalidatePath(`/app/jobs/${jobId}`, "layout");
    return { ok: true as const, scored: false, empty: true };
  }

  await supabase.from("job_progress").update({ status: "done", updated_at: now }).eq("job_id", jobId).eq("step", "interview");
  const scored = await scoreRound(supabase, interviewId);
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return { ok: true as const, scored: scored.ok, empty: false };
}

/** "Try again" on a scorecard that failed to score. */
export async function retryScore(jobId: string, interviewId: string) {
  const user = await getUser();
  if (!user) return fail("Please log in again.");
  if (!isId(jobId) || !isId(interviewId)) return fail("Unknown round.");
  const supabase = await createClient();
  const res = await scoreRound(supabase, interviewId);
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return res;
}

/** "Drill this": adds the fix's practice questions to the bank and returns the first one. */
export async function drillThis(jobId: string, interviewId: string, index: number) {
  const user = await getUser();
  if (!user) return fail("Please log in again.");
  if (!isId(jobId) || !isId(interviewId) || !Number.isInteger(index) || index < 0 || index > 2) return fail("Unknown fix.");
  const supabase = await createClient();
  const res = await drillFix(supabase, interviewId, index);
  if (res.ok) revalidatePath(`/app/jobs/${jobId}`, "layout");
  return res;
}
