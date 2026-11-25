"use server";

import { revalidatePath } from "next/cache";
import { MIN_WORDS } from "@/lib/question-meta";
import { hintFor, modelAnswerFor, reviewAnswer, runQuestions, type PracticeResult } from "@/lib/questions";
import type { StepResult } from "@/lib/resume";
import { createClient, getUser } from "@/lib/supabase/server";

const SESSION_MESSAGE = "Your session ended. Please log in again.";
const isId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

const MAX_CHARS = 6000;

/** Writes the 40-question bank for a job (once). */
export async function writeQuestions(jobId: string): Promise<StepResult> {
  const user = await getUser();
  if (!user || !isId(jobId)) return { ok: false, message: SESSION_MESSAGE, reason: "other" };
  const supabase = await createClient();
  const res = await runQuestions(supabase, jobId);
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return res;
}

/** Scores one practice answer and updates the weak-spot list. */
export async function submitAnswer(questionId: string, answer: string): Promise<PracticeResult> {
  const user = await getUser();
  if (!user || !isId(questionId)) return { ok: false, message: SESSION_MESSAGE };
  const text = answer.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words < MIN_WORDS) return { ok: false, message: `Write at least ${MIN_WORDS} words so Naisha has something to judge.` };
  if (text.length > MAX_CHARS) return { ok: false, message: "That's a bit long. Keep it under about 800 words." };
  const supabase = await createClient();
  const res = await reviewAnswer(supabase, questionId, text);
  if (res.ok) revalidatePath(`/app/jobs/${res.jobId}`, "layout");
  return res;
}

export async function getHint(questionId: string): Promise<{ ok: true; hint: string } | { ok: false; message: string }> {
  const user = await getUser();
  if (!user || !isId(questionId)) return { ok: false, message: SESSION_MESSAGE };
  return hintFor(await createClient(), questionId);
}

export async function getModelAnswer(questionId: string): Promise<{ ok: true; answer: string } | { ok: false; message: string }> {
  const user = await getUser();
  if (!user || !isId(questionId)) return { ok: false, message: SESSION_MESSAGE };
  return modelAnswerFor(await createClient(), questionId);
}
