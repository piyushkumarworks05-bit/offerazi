import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AiError, aiJson } from "@/lib/ai";
import { briefAsText, readBrief } from "@/lib/company";
import type { Database, Json } from "@/lib/database.types";
import {
  DIMENSIONS,
  MAX_ANSWERS_PER_STAGE,
  PLANS,
  deliveryStats,
  stageEnds,
  type Dimension,
  type DirectorsCut,
  type Inconsistency,
  type Moment,
  type Round,
  type ScorecardData,
  type TopFix,
  type Turn,
} from "@/lib/interview";
import { overallScore, verdictFor } from "@/lib/scores";

type Sb = SupabaseClient<Database>;

export const MOCK_LABEL = "From your mock round";

/* ───────────── reading and cleaning a transcript from the browser ───────────── */

const turnSchema = z.object({
  who: z.enum(["naisha", "you"]),
  text: z.string().max(6000),
  at: z.number().min(0).max(4 * 3600),
  stage: z.number().int().min(0).max(10),
  dur: z.number().min(0).max(3600).optional(),
  pauses: z.array(z.number().min(0).max(3600)).max(200).optional(),
  mode: z.enum(["voice", "text"]).optional(),
});
const transcriptSchema = z.array(turnSchema).max(200);

export function cleanTranscript(raw: unknown): Turn[] | null {
  const parsed = transcriptSchema.safeParse(raw);
  if (!parsed.success) return null;
  return parsed.data.map((t) => ({ ...t, text: t.text.trim() })).filter((t) => t.text.length > 0);
}

export function readTranscript(json: Json): Turn[] {
  return cleanTranscript(json) ?? [];
}

async function jobFacts(supabase: Sb, jobId: string) {
  const [{ data: job }, { data: briefRow }] = await Promise.all([
    supabase.from("jobs").select("id, role_title, company_name, jd_text, cv_text").eq("id", jobId).maybeSingle(),
    supabase.from("company_briefs").select("*").eq("job_id", jobId).maybeSingle(),
  ]);
  const brief = briefRow ? readBrief(briefRow) : null;
  return { job, facts: brief ? briefAsText(brief) : null };
}

const transcriptText = (t: Turn[]) => t.map((x) => `[${Math.round(x.at)}s] ${x.who === "naisha" ? "Naisha" : "Candidate"}: ${x.text}`).join("\n");

/* ───────────── live turns (FAST model) ───────────── */

const turnReply = z.object({ say: z.string().min(2).max(600), move_on: z.coerce.boolean().default(false) });

const TURN_SYSTEM = `You are Naisha, a warm but sharp interviewer at the company in the job post. You are running a live mock interview.
RULES:
- Never give feedback, scores, praise or tips during the round. No "great answer". Just interview.
- Speak like a real person on a call: one or two short sentences, under 40 words, plain English.
- If the last answer was vague (no number, no "I", no result), ask ONE short follow-up that digs in, e.g. "By how much?" or "What did you do yourself?".
- If the stage goal is covered, set move_on true and ask the next stage's opening question in your own words.
- Only mention company facts that are given to you. Never invent facts about the candidate.
Return JSON: { "say": "what you say next", "move_on": true | false }`;

export type TurnResult = { ok: true; say: string; stage: number; done: boolean } | { ok: false; message: string };

/**
 * Naisha's next line. Code decides the hard limits: time per stage, at most three answers per stage,
 * and a fixed closing line after the last stage. The AI only chooses follow-up vs next question.
 */
export async function nextTurn(supabase: Sb, interviewId: string, transcript: Turn[], elapsedSec: number): Promise<TurnResult> {
  const { data: row } = await supabase.from("interviews").select("id, job_id, round, status").eq("id", interviewId).maybeSingle();
  if (!row) return { ok: false, message: "We couldn't find this round. Start it again." };
  if (row.status !== "in_progress") return { ok: false, message: "This round has already ended." };
  const round = (row.round === 2 ? 2 : 1) as Round;
  const plan = PLANS[round];
  const ends = stageEnds(round);

  await supabase.from("interviews").update({ transcript: transcript as unknown as Json }).eq("id", interviewId);

  const last = transcript[transcript.length - 1];
  const stage = Math.min(plan.length - 1, last?.stage ?? 0);
  const answersHere = transcript.filter((t) => t.who === "you" && t.stage === stage).length;
  const timeUp = elapsedSec >= ends[stage];
  const mustMove = timeUp || answersHere >= MAX_ANSWERS_PER_STAGE;
  const isLast = stage === plan.length - 1;

  if (mustMove && isLast) return { ok: true, say: closingLine(round), stage, done: true };

  const { job, facts } = await jobFacts(supabase, row.job_id);
  if (!job) return { ok: false, message: "We couldn't find this job." };
  const nextStage = plan[Math.min(stage + 1, plan.length - 1)];

  try {
    const ai = await aiJson({
      task: "interview_turn",
      model: "fast",
      stickyKey: interviewId,
      maxTokens: 300,
      timeoutMs: 15_000,
      system: TURN_SYSTEM,
      user: `Role: ${job.role_title} at ${job.company_name}
Round ${round}: ${round === 1 ? "role and résumé" : "HR and culture"}
Current stage: ${plan[stage].title} (goal: ${plan[stage].goal})
${isLast ? "This is the last stage." : `Next stage: ${nextStage.title}. Its opening question: "${nextStage.q}"`}
${mustMove ? "Time is up for this stage: you MUST move on now." : `Answers in this stage so far: ${answersHere}.`}

CV (for follow-ups only):
<<CV>>
${(job.cv_text ?? "(no CV)").slice(0, 5000)}
<</CV>>
Company facts: ${facts ? facts.slice(0, 1500) : "(none)"}

Conversation so far:
<<T>>
${transcriptText(transcript.slice(-12))}
<</T>>`,
      schema: turnReply,
    });
    const moveOn = mustMove || ai.move_on;
    if (moveOn && isLast) return { ok: true, say: closingLine(round), stage, done: true };
    return { ok: true, say: ai.say.trim(), stage: moveOn ? stage + 1 : stage, done: false };
  } catch (err) {
    console.error("[interview] turn failed:", err instanceof Error ? err.message : err);
    // Never leave the candidate hanging: fall back to the plan's next question.
    if (isLast) return { ok: true, say: closingLine(round), stage, done: true };
    return { ok: true, say: nextStage.q, stage: stage + 1, done: false };
  }
}

function closingLine(round: Round) {
  return round === 1
    ? "That's all from me for this round. Thank you! Tap End round to see your scorecard."
    : "That's a wrap on the HR round. Thank you! Tap End round to see your scorecard.";
}

/* ───────────── scoring (SMART model) ───────────── */

const sc = z.coerce.number().min(0).max(10);
const scoreSchema = z.object({
  dimensions: z.array(z.object({ key: z.string(), score: sc, quote: z.string().nullable().default(null), note: z.string().default("") })).min(5),
  inconsistencies: z.array(z.object({ said: z.string(), cv: z.string(), fix: z.string().default("") })).default([]),
  top_fixes: z.array(z.object({ title: z.string(), why: z.string().default(""), tag: z.string().default("Practice"), drill: z.array(z.string()).default([]) })).default([]),
  directors_cut: z.array(z.object({ question: z.string().default(""), before: z.string(), after: z.string(), note: z.string().default("") })).default([]),
  archetype: z.string().min(2).max(60),
  headline: z.string().min(3).max(80),
  strongest: z.string().nullable().default(null),
  weakest: z.string().nullable().default(null),
});

const SCORE_SYSTEM = `You are the scoring director inside Offerazi. You read a mock interview transcript and score the candidate honestly.
HARD RULES:
- Score each of these 7 dimensions from 0 to 10: content, structure, clarity, delivery, confidence, resume_ownership, company_knowledge.
- Every "quote" must be copied word for word from the CANDIDATE's answers (under 25 words). If there is nothing to quote, use null.
- "inconsistencies": only where the candidate said something that contradicts the CV. Quote both sides exactly. Never invent.
- "top_fixes": exactly 3, most important first. "drill" = 2 practice questions for that fix, each under 25 words.
- "directors_cut": at most 2 weak answers. "before" = the candidate's exact words. "after" = a better version using ONLY facts the candidate said or the CV contains. Never add numbers that are not in the answer or CV.
- "archetype": a fun 2–4 word filmi character for this performance (e.g. "The Humble Hero"). No real people.
- "headline": under 8 words, uppercase-friendly, honest (e.g. "PROMISING, BUT TIGHTEN THE SCRIPT.").
- "strongest"/"weakest": short exact quotes from the candidate, or null.
Return JSON only.`;

const norm = (s: string) => s.toLowerCase().replace(/[“”"'’]/g, "").replace(/[^a-z0-9%₹ ]/g, " ").replace(/\s+/g, " ").trim();
const numbers = (s: string) => (s.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,]/g, "").replace(/\.$/, ""));

/** Finds the answer that contains this quote and returns its time, or null if it isn't really there. */
function locate(quote: string | null, yours: Turn[]): Moment | null {
  if (!quote) return null;
  const q = norm(quote);
  if (q.length < 4) return null;
  const hit = yours.find((t) => norm(t.text).includes(q));
  if (hit) return { at: hit.at, text: quote.trim() };
  // Accept a quote whose first six words appear (models trim punctuation and endings).
  const head = q.split(" ").slice(0, 6).join(" ");
  const loose = head.split(" ").length >= 4 ? yours.find((t) => norm(t.text).includes(head)) : undefined;
  return loose ? { at: loose.at, text: quote.trim() } : null;
}

export type ScoreResult = { ok: true } | { ok: false; message: string };

/** Scores a completed round and saves the scorecard. Safe to call again (replaces the old one). */
export async function scoreRound(supabase: Sb, interviewId: string): Promise<ScoreResult> {
  const { data: row } = await supabase.from("interviews").select("*").eq("id", interviewId).maybeSingle();
  if (!row) return { ok: false, message: "We couldn't find this round." };
  if (row.status !== "completed") return { ok: false, message: "Finish the round first." };
  const transcript = readTranscript(row.transcript);
  const yours = transcript.filter((t) => t.who === "you");
  if (!yours.length) return { ok: false, message: "There were no answers to score." };

  const { job, facts } = await jobFacts(supabase, row.job_id);
  if (!job) return { ok: false, message: "We couldn't find this job." };
  const cv = job.cv_text ?? "";

  try {
    const ai = await aiJson({
      task: "scorecard",
      model: "smart",
      maxTokens: 3500,
      timeoutMs: 90_000,
      system: SCORE_SYSTEM,
      user: `Role: ${job.role_title} at ${job.company_name}. Round ${row.round}.
CV:
<<CV>>
${cv.slice(0, 8000) || "(no CV)"}
<</CV>>
Company facts: ${facts ? facts.slice(0, 2000) : "(none)"}

Transcript:
<<T>>
${transcriptText(transcript)}
<</T>>

Return JSON: { "dimensions": [ { "key": "content", "score": 0-10, "quote": "…" | null, "note": "one short sentence" } ×7 ],
"inconsistencies": [ { "said": "…", "cv": "…", "fix": "…" } ], "top_fixes": [ { "title": "…", "why": "…", "tag": "Content" , "drill": ["…","…"] } ×3 ],
"directors_cut": [ { "question": "…", "before": "…", "after": "…", "note": "…" } ], "archetype": "…", "headline": "…", "strongest": "…", "weakest": "…" }`,
      schema: scoreSchema,
    });

    // Guards: keep only what the transcript and CV can back up.
    const dims: Dimension[] = DIMENSIONS.map((d) => {
      const got = ai.dimensions.find((x) => x.key.toLowerCase().replace(/[^a-z]/g, "_").replace(/_+/g, "_") === d.key || x.key.toLowerCase().startsWith(d.key.split("_")[0]));
      const score = Math.round(Math.max(0, Math.min(10, got?.score ?? 5)) * 10) / 10;
      const found = locate(got?.quote ?? null, yours);
      return { key: d.key, label: d.label, score, quote: found?.text ?? null, at: found?.at ?? null, note: (got?.note ?? "").slice(0, 200) };
    });
    const overall = overallScore(dims.map((d) => d.score));
    const cvNorm = norm(cv);
    const allNumbers = new Set([...numbers(yours.map((t) => t.text).join(" ")), ...numbers(cv)]);

    const inconsistencies: Inconsistency[] = ai.inconsistencies
      .map((x) => {
        const said = locate(x.said, yours);
        const cvOk = x.cv.trim().length > 3 && cvNorm.includes(norm(x.cv).split(" ").slice(0, 5).join(" "));
        const numsOk = [...numbers(x.said), ...numbers(x.cv)].every((n) => allNumbers.has(n));
        return said && cvOk && numsOk ? { said: x.said.trim(), cv: x.cv.trim(), at: said.at, fix: x.fix.slice(0, 240) } : null;
      })
      .filter((x): x is Inconsistency => x !== null)
      .slice(0, 3);

    const topFixes: TopFix[] = ai.top_fixes.slice(0, 3).map((f) => ({
      title: f.title.slice(0, 90),
      why: f.why.slice(0, 240),
      tag: f.tag.slice(0, 24),
      drill: f.drill.map((q) => q.trim()).filter((q) => q.length >= 10).slice(0, 2),
    }));

    const directorsCut: DirectorsCut[] = ai.directors_cut
      .map((c) => {
        const before = locate(c.before, yours);
        const afterNumsOk = numbers(c.after).every((n) => allNumbers.has(n));
        if (!before || !afterNumsOk || c.after.trim().length < 20) return null;
        const question = [...transcript].reverse().find((t) => t.who === "naisha" && t.at <= (before.at ?? 0))?.text ?? c.question;
        return { at: before.at, question: question.slice(0, 200), before: c.before.trim(), after: c.after.trim().slice(0, 700), note: c.note.slice(0, 200) };
      })
      .filter((x): x is DirectorsCut => x !== null)
      .slice(0, 2);

    const stats = deliveryStats(transcript);
    const data: ScorecardData = {
      overall,
      verdict: verdictFor(overall),
      archetype: ai.archetype.trim(),
      headline: ai.headline.trim().replace(/\s+/g, " "),
      dimensions: dims,
      delivery: {
        ...stats,
        durationSec: row.duration_sec ?? 0,
        strongest: locate(ai.strongest, yours),
        weakest: locate(ai.weakest, yours),
      },
      inconsistencies,
      topFixes,
      directorsCut,
    };

    const { error } = await supabase.from("scorecards").upsert(
      {
        interview_id: interviewId,
        overall,
        dimensions: data.dimensions as unknown as Json,
        delivery_stats: { ...data.delivery, headline: data.headline } as unknown as Json,
        inconsistencies: data.inconsistencies as unknown as Json,
        top_fixes: data.topFixes as unknown as Json,
        directors_cut: data.directorsCut as unknown as Json,
        archetype: data.archetype,
        verdict: data.verdict,
      },
      { onConflict: "interview_id" },
    );
    if (error) throw new Error(`save failed: ${error.message}`);
    return { ok: true };
  } catch (err) {
    console.error("[interview] scoring failed:", err instanceof Error ? err.message : err);
    return { ok: false, message: err instanceof AiError ? err.userMessage : "Naisha's still writing your review. Try again." };
  }
}

/** Reads a saved scorecard row back into the shape the screens use. */
export function readScorecard(row: Database["public"]["Tables"]["scorecards"]["Row"]): ScorecardData | null {
  const dims = row.dimensions as unknown as Dimension[];
  if (!Array.isArray(dims) || dims.length === 0) return null;
  const delivery = row.delivery_stats as unknown as ScorecardData["delivery"] & { headline?: string };
  const overall = overallScore(dims.map((d) => d.score));
  return {
    overall,
    verdict: verdictFor(overall),
    archetype: row.archetype ?? "The Newcomer",
    headline: delivery?.headline ?? "THE FIRST TAKE IS IN.",
    dimensions: dims,
    delivery,
    inconsistencies: (row.inconsistencies as unknown as Inconsistency[]) ?? [],
    topFixes: (row.top_fixes as unknown as TopFix[]) ?? [],
    directorsCut: (row.directors_cut as unknown as DirectorsCut[]) ?? [],
  };
}

/* ───────────── "Drill this": a fix becomes practice questions ───────────── */

export async function drillFix(supabase: Sb, interviewId: string, index: number): Promise<{ ok: true; questionId: string } | { ok: false; message: string }> {
  const { data: row } = await supabase.from("interviews").select("id, job_id").eq("id", interviewId).maybeSingle();
  const { data: card } = await supabase.from("scorecards").select("*").eq("interview_id", interviewId).maybeSingle();
  if (!row || !card) return { ok: false, message: "We couldn't find this scorecard." };
  const fixes = (card.top_fixes as unknown as TopFix[]) ?? [];
  const fix = fixes[index];
  if (!fix) return { ok: false, message: "We couldn't find that fix." };

  // Already drilled: open the first question again instead of adding copies.
  if (fix.drilled?.length) return { ok: true, questionId: fix.drilled[0] };

  const texts = (fix.drill.length ? fix.drill : [`Answer again, fixing this: ${fix.title}`]).slice(0, 2);
  const { data: first } = await supabase.from("questions").select("sort").eq("job_id", row.job_id).order("sort", { ascending: true }).limit(1).maybeSingle();
  const top = (first?.sort ?? 0) - texts.length - 1;
  const { data: inserted, error } = await supabase
    .from("questions")
    .insert(
      texts.map((text, i) => ({
        job_id: row.job_id,
        category: "behavioural",
        text: text.slice(0, 300),
        why_they_ask: `Your mock round flagged this: ${fix.title}`.slice(0, 300),
        source_label: MOCK_LABEL,
        sort: top + i,
      })),
    )
    .select("id");
  if (error || !inserted?.length) return { ok: false, message: "Couldn't add the drill questions. Try again." };

  const ids = inserted.map((q) => q.id);
  fixes[index] = { ...fix, drilled: ids };
  await supabase.from("scorecards").update({ top_fixes: fixes as unknown as Json }).eq("interview_id", interviewId);
  return { ok: true, questionId: ids[0] };
}
