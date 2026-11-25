import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AiError, aiJson } from "@/lib/ai";
import { briefAsText, readBrief } from "@/lib/company";
import type { Database, Json, QuestionRow } from "@/lib/database.types";
import type { StepResult } from "@/lib/resume";

type Sb = SupabaseClient<Database>;

import { CATEGORIES, MODEL_UNLOCK, PRACTISE_GOAL, SOURCE_LABEL, WEAK_BELOW, type Category, type Feedback } from "@/lib/question-meta";

const TARGET: Record<Category, number> = { role: 12, resume: 10, behavioural: 10, company: 8 };

/* ───────────── writing the bank ───────────── */

const bankSchema = z.object({
  questions: z
    .array(z.object({ category: z.string(), text: z.string().min(10), why_they_ask: z.string().default("") }))
    .min(10),
});

const BANK_SYSTEM = `You are the interview coach inside Offerazi, an interview-prep app for job seekers in India.
You write the questions this candidate is most likely to be asked.

HARD RULES:
- Never claim a question was "reported" or "asked before". These are likely questions, not leaked ones.
- "resume" questions must point at something the CV really says (a job, project, number or skill). Never invent CV content.
- "company" questions may only use the company facts given, or the job description. No outside knowledge.
- One question per item, under 30 words, the way a real interviewer would say it.
- "why_they_ask": one sentence, under 25 words, on what the interviewer is really checking.
- No duplicates. Plain English.`;

function bankPrompt(job: { role_title: string; company_name: string; jd_text: string; cv_text: string | null }, facts: string | null) {
  return `Role: ${job.role_title}
Company: ${job.company_name}

Job description:
<<JD>>
${job.jd_text.slice(0, 8000)}
<</JD>>

Candidate CV:
<<CV>>
${(job.cv_text ?? "(no CV available: write general resume questions about their experience)").slice(0, 10_000)}
<</CV>>

Company facts (from their own website):
<<FACTS>>
${facts ?? "(no brief yet: use only the job description)"}
<</FACTS>>

Return JSON: { "questions": [ { "category": "role" | "resume" | "behavioural" | "company", "text": "the question", "why_they_ask": "…" } ] }
Write exactly 40: 12 role, 10 resume, 10 behavioural, 8 company. Order each group from most to least likely.`;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

async function waitForOtherRun(supabase: Sb, jobId: string): Promise<StepResult | null> {
  const deadline = Date.now() + 3 * 60_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const { data } = await supabase.from("jobs").select("questions_status, questions_error").eq("id", jobId).maybeSingle();
    if (!data || data.questions_status === "pending") return null;
    if (data.questions_status === "done") return { ok: true };
    if (data.questions_status === "failed") return { ok: false, message: data.questions_error ?? "Naisha's stuck in traffic. Try again.", reason: "ai" };
  }
  return null;
}

/** Writes the 40-question bank. Safe to call again; never replaces a bank that has practice on it. */
export async function runQuestions(supabase: Sb, jobId: string): Promise<StepResult> {
  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).maybeSingle();
  if (!job) return { ok: false, message: "We couldn't find this job.", reason: "other" };

  const { count } = await supabase.from("questions").select("id", { count: "exact", head: true }).eq("job_id", jobId);
  if ((count ?? 0) > 0) {
    if (job.questions_status !== "done") await supabase.from("jobs").update({ questions_status: "done", questions_error: null }).eq("id", jobId);
    return { ok: true };
  }
  if (job.questions_status === "running" && job.questions_updated_at && Date.now() - new Date(job.questions_updated_at).getTime() < 4 * 60_000) {
    const other = await waitForOtherRun(supabase, jobId);
    if (other) return other;
  }

  const now = () => new Date().toISOString();
  await supabase.from("jobs").update({ questions_status: "running", questions_error: null, questions_updated_at: now() }).eq("id", jobId);

  const { data: briefRow } = await supabase.from("company_briefs").select("*").eq("job_id", jobId).maybeSingle();
  const brief = briefRow ? readBrief(briefRow) : null;

  try {
    const ai = await aiJson({
      task: "questions",
      model: "smart",
      system: BANK_SYSTEM,
      user: bankPrompt(job, brief ? briefAsText(brief) : null),
      schema: bankSchema,
      maxTokens: 7000,
      timeoutMs: 120_000,
    });
    const seen = new Set<string>();
    const kept: Record<Category, { text: string; why: string }[]> = { role: [], resume: [], behavioural: [], company: [] };
    for (const q of ai.questions) {
      const cat = q.category.toLowerCase().replace("behavioral", "behavioural").replace("cv", "resume") as Category;
      if (!CATEGORIES.includes(cat)) continue;
      const key = norm(q.text);
      if (seen.has(key) || kept[cat].length >= TARGET[cat]) continue;
      seen.add(key);
      kept[cat].push({ text: q.text.trim().slice(0, 300), why: q.why_they_ask.trim().slice(0, 300) });
    }
    const rows = CATEGORIES.flatMap((cat) => kept[cat]).length;
    if (rows < 20) throw new AiError(`only ${rows} usable questions`);

    // Interleave so the top of the list mixes categories (most likely first).
    const order: { category: Category; text: string; why: string }[] = [];
    for (let i = 0; i < 12; i++) for (const cat of CATEGORIES) if (kept[cat][i]) order.push({ category: cat, ...kept[cat][i] });

    const { error } = await supabase.from("questions").insert(
      order.map((q, i) => ({ job_id: jobId, category: q.category, text: q.text, why_they_ask: q.why || null, source_label: SOURCE_LABEL[q.category], sort: i })),
    );
    if (error) throw new Error(`save failed: ${error.message}`);
    await supabase.from("jobs").update({ questions_status: "done", questions_error: null, questions_updated_at: now() }).eq("id", jobId);
    return { ok: true };
  } catch (err) {
    const message = err instanceof AiError ? err.userMessage : "Naisha's stuck in traffic. Try again.";
    console.error("[questions] bank failed:", err instanceof Error ? err.message : err);
    await supabase.from("jobs").update({ questions_status: "failed", questions_error: message, questions_updated_at: now() }).eq("id", jobId);
    return { ok: false, message, reason: "ai" };
  }
}

/* ───────────── practice: feedback, hint, model answer ───────────── */

const score = z.coerce.number().min(0).max(10);
const feedbackSchema = z.object({
  scores: z.object({ structure: score, specificity: score, relevance: score, confidence: score }),
  overall: score,
  verdict: z.string().min(3),
  strengths: z.array(z.string()).default([]),
  fixes: z.array(z.string()).default([]),
});

const COACH = `You are Naisha, the interview coach inside Offerazi: warm, direct, a little filmi, never mean.
Judge one practice answer the way a sharp interviewer at this company would.

Rules:
- Score 0-10 each: structure (clear STAR flow), specificity (real details, numbers), relevance (answers THIS question for THIS role), confidence (owns the outcome, no rambling or hedging).
- "overall" is your honest overall score. 7+ means interview-ready.
- Feedback is about the answer only. Never invent facts about the candidate.
- "verdict": one line, under 15 words. "strengths": up to 2. "fixes": 1 to 3, each under 25 words, concrete.`;

type QuestionCtx = { q: QuestionRow; job: { role_title: string; company_name: string; jd_text: string; cv_text: string | null } };

async function loadQuestion(supabase: Sb, questionId: string): Promise<QuestionCtx | null> {
  const { data: q } = await supabase.from("questions").select("*").eq("id", questionId).maybeSingle();
  if (!q) return null;
  const { data: job } = await supabase.from("jobs").select("role_title, company_name, jd_text, cv_text").eq("id", q.job_id).maybeSingle();
  return job ? { q, job } : null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Marks the Questions step done once enough questions are practised (never undoes it). */
async function syncQuestionsStep(supabase: Sb, jobId: string) {
  const { count } = await supabase.from("questions").select("id", { count: "exact", head: true }).eq("job_id", jobId).eq("practised", true);
  if ((count ?? 0) < PRACTISE_GOAL) return count ?? 0;
  await supabase.from("job_progress").update({ status: "done", updated_at: new Date().toISOString() }).eq("job_id", jobId).eq("step", "questions").neq("status", "done");
  return count ?? 0;
}

export type PracticeResult = { ok: true; feedback: Feedback; weak: boolean; practisedCount: number; jobId: string } | { ok: false; message: string };

export async function reviewAnswer(supabase: Sb, questionId: string, answer: string): Promise<PracticeResult> {
  const ctx = await loadQuestion(supabase, questionId);
  if (!ctx) return { ok: false, message: "We couldn't find that question." };
  const { q, job } = ctx;
  try {
    const ai = await aiJson({
      task: "practice_feedback",
      model: "fast",
      system: COACH,
      user: `Role: ${job.role_title} at ${job.company_name}
Question (${q.category}): ${q.text}
What the interviewer checks: ${q.why_they_ask ?? "-"}

Candidate's answer:
<<ANSWER>>
${answer}
<</ANSWER>>

Return JSON: { "scores": { "structure": 0-10, "specificity": 0-10, "relevance": 0-10, "confidence": 0-10 }, "overall": 0-10, "verdict": "…", "strengths": ["…"], "fixes": ["…"] }`,
      schema: feedbackSchema,
      maxTokens: 900,
      timeoutMs: 45_000,
    });
    const feedback: Feedback = {
      overall: round1(ai.overall),
      scores: { structure: round1(ai.scores.structure), specificity: round1(ai.scores.specificity), relevance: round1(ai.scores.relevance), confidence: round1(ai.scores.confidence) },
      verdict: ai.verdict.trim(),
      strengths: ai.strengths.slice(0, 2),
      fixes: ai.fixes.slice(0, 3),
    };
    const weak = feedback.overall < WEAK_BELOW;
    const { error } = await supabase
      .from("practice_answers")
      .insert({ question_id: q.id, answer_text: answer, scores: { ...feedback.scores, overall: feedback.overall } as unknown as Json, feedback: feedback as unknown as Json });
    if (error) throw new Error(`save failed: ${error.message}`);
    await supabase
      .from("questions")
      .update({ practised: true, weak, attempts: q.attempts + 1, best_score: Math.max(q.best_score ?? 0, feedback.overall) })
      .eq("id", q.id);
    const practisedCount = await syncQuestionsStep(supabase, q.job_id);
    return { ok: true, feedback, weak, practisedCount, jobId: q.job_id };
  } catch (err) {
    console.error("[questions] feedback failed:", err instanceof Error ? err.message : err);
    return { ok: false, message: err instanceof AiError ? err.userMessage : "Naisha's stuck in traffic. Try again." };
  }
}

export async function hintFor(supabase: Sb, questionId: string): Promise<{ ok: true; hint: string } | { ok: false; message: string }> {
  const ctx = await loadQuestion(supabase, questionId);
  if (!ctx) return { ok: false, message: "We couldn't find that question." };
  if (ctx.q.hint) return { ok: true, hint: ctx.q.hint };
  try {
    const ai = await aiJson({
      task: "hint",
      model: "fast",
      system: `${COACH}\nNow give ONE hint (under 40 words) that nudges the candidate toward a strong answer without writing it for them. Point to a real CV item if one fits; never invent one.`,
      user: `Role: ${ctx.job.role_title} at ${ctx.job.company_name}\nQuestion: ${ctx.q.text}\n\nCV:\n<<CV>>\n${(ctx.job.cv_text ?? "").slice(0, 6000)}\n<</CV>>\n\nReturn JSON: { "hint": "…" }`,
      schema: z.object({ hint: z.string().min(5) }),
      maxTokens: 300,
      timeoutMs: 30_000,
    });
    const hint = ai.hint.trim().slice(0, 400);
    await supabase.from("questions").update({ hint, hint_used: true }).eq("id", questionId);
    return { ok: true, hint };
  } catch (err) {
    return { ok: false, message: err instanceof AiError ? err.userMessage : "Naisha's stuck in traffic. Try again." };
  }
}

/** Unlocked once the user has scored 7+ on this question. Built only from the real CV. */
export async function modelAnswerFor(supabase: Sb, questionId: string): Promise<{ ok: true; answer: string } | { ok: false; message: string }> {
  const ctx = await loadQuestion(supabase, questionId);
  if (!ctx) return { ok: false, message: "We couldn't find that question." };
  if ((ctx.q.best_score ?? 0) < MODEL_UNLOCK) return { ok: false, message: "Score 7 or more on this question to unlock the model answer." };
  if (ctx.q.model_answer) return { ok: true, answer: ctx.q.model_answer };
  try {
    const ai = await aiJson({
      task: "model_answer",
      model: "fast",
      system: `${COACH}\nNow write a model answer of 150-200 words in the first person, STAR shape. Use ONLY facts from the CV. Where a detail is missing, write [your example] instead of inventing it.`,
      user: `Role: ${ctx.job.role_title} at ${ctx.job.company_name}\nQuestion: ${ctx.q.text}\n\nCV:\n<<CV>>\n${(ctx.job.cv_text ?? "").slice(0, 8000)}\n<</CV>>\n\nReturn JSON: { "answer": "…" }`,
      schema: z.object({ answer: z.string().min(40) }),
      maxTokens: 700,
      timeoutMs: 40_000,
    });
    const answer = ai.answer.trim().slice(0, 2000);
    await supabase.from("questions").update({ model_answer: answer }).eq("id", questionId);
    return { ok: true, answer };
  } catch (err) {
    return { ok: false, message: err instanceof AiError ? err.userMessage : "Naisha's stuck in traffic. Try again." };
  }
}

/** The latest feedback for each question of a job (for the review card). */
export async function latestFeedback(supabase: Sb, questionIds: string[]) {
  if (!questionIds.length) return {} as Record<string, { feedback: Feedback; answer: string }>;
  const { data } = await supabase.from("practice_answers").select("question_id, answer_text, feedback, created_at").in("question_id", questionIds).order("created_at", { ascending: false });
  const out: Record<string, { feedback: Feedback; answer: string }> = {};
  for (const r of data ?? []) if (!out[r.question_id]) out[r.question_id] = { feedback: r.feedback as unknown as Feedback, answer: r.answer_text };
  return out;
}
