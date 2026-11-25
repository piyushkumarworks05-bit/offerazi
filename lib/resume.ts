import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AiError, aiJson } from "@/lib/ai";
import { readCvText } from "@/lib/cv";
import type { Database, Json, JobRow } from "@/lib/database.types";
import {
  cleanKeywords,
  computeScores,
  guardChanges,
  impactScore,
  missingSkills,
  parseCv,
  readChoices,
  sectionsForPrompt,
  sectionsToText,
  type Change,
  type Choices,
  type Keyword,
  type MissingSkill,
  type Section,
} from "@/lib/resume-core";

type Sb = SupabaseClient<Database>;
export type StepResult = { ok: true } | { ok: false; message: string; reason: "cv" | "ai" | "site" | "other" };

/* ───────────── step 1: read the CV ───────────── */

export async function ensureCvText(supabase: Sb, job: JobRow): Promise<StepResult & { text?: string }> {
  if (job.cv_status === "done" && job.cv_text) return { ok: true, text: job.cv_text };
  const res = await readCvText(supabase, job);
  if (!res.ok) {
    await supabase.from("jobs").update({ cv_status: "failed", cv_error: res.message }).eq("id", job.id);
    return { ok: false, message: res.message, reason: "cv" };
  }
  await supabase.from("jobs").update({ cv_status: "done", cv_error: null, cv_text: res.text }).eq("id", job.id);
  return { ok: true, text: res.text };
}

/* ───────────── step 2: tailor ───────────── */

const SYSTEM = `You are the résumé editor inside Offerazi, an interview-prep app for job seekers in India.
You tailor a candidate's CV to one job description.

HARD RULES (breaking any of them makes the whole answer useless):
- Never invent experience, employers, job titles, projects, tools, skills, numbers, dates or results.
- Only rephrase what the CV already says: stronger verbs, clearer outcomes, the job description's wording where it truly fits.
- "before" must be copied exactly from ONE CV line, using the line's id (e.g. "b7").
- If a better line needs a number the CV doesn't give, write [NUMBER] where it goes and ask for it in "question". Never guess a number.
- Only use a skill from the job description in "after" if the CV line already clearly describes doing it.
- Keep each "after" to one line, under 220 characters, in the same tense and person as the CV.
- Plain English. No buzzword soup, no emojis.`;

const schema = z.object({
  keywords: z
    .array(
      z.object({
        term: z.string().min(1),
        aliases: z.array(z.string()).default([]),
        importance: z.enum(["must", "nice"]).catch("nice"),
        why: z.string().default(""),
      }),
    )
    .min(1),
  changes: z
    .array(
      z.object({
        block: z.string(),
        before: z.string(),
        after: z.string(),
        reason: z.string().default(""),
        kind: z.string().default(""),
        question: z.string().nullish(),
      }),
    )
    .default([]),
  seniority_fit: z.coerce.number().min(0).max(10),
});

function buildPrompt(job: JobRow, sections: Section[]) {
  return `Role: ${job.role_title}
Company: ${job.company_name}

Job description:
<<JD>>
${job.jd_text.slice(0, 12_000)}
<</JD>>

Candidate CV, one line per id (headings start with ##):
<<CV>>
${sectionsForPrompt(sections)}
<</CV>>

Return JSON with exactly these keys:
{
  "keywords": [ { "term": "skill or requirement as written in the JD", "aliases": ["other ways to write it"], "importance": "must" | "nice", "why": "under 15 words, from the JD" } ],
  "changes": [ { "block": "b3", "before": "exact text of that CV line", "after": "tailored line", "reason": "under 20 words: why this helps for this job", "kind": "Impact | JD keywords | Clarity | STAR", "question": null or "short question when after contains [NUMBER]" } ],
  "seniority_fit": 0-10 (how well the CV's level matches the role's level)
}
Give 12 to 30 keywords, copied from the JD. Give 10 to 15 changes, each on a different CV line, best first.
Prefer experience and project lines. Skip lines that are already strong.`;
}

type Saved = {
  sections: Section[];
  keywords: Keyword[];
  changes: Change[];
  missing: MissingSkill[];
  audit: { linesChecked: number; discarded: number };
};

/** Reads a saved résumé result into typed data (jsonb columns). */
export function readResult(row: Database["public"]["Tables"]["resume_results"]["Row"]) {
  const parsed = (row.parsed_resume ?? {}) as unknown as Partial<Pick<Saved, "sections" | "audit">>;
  const data = {
    sections: parsed.sections ?? [],
    audit: parsed.audit ?? { linesChecked: 0, discarded: 0 },
    keywords: (row.jd_keywords ?? []) as unknown as Keyword[],
    changes: (row.changes ?? []) as unknown as Change[],
    missing: (row.missing_skills ?? []) as unknown as MissingSkill[],
    choices: readChoices(row),
  };
  return data;
}

const RUNNING_STALE_MS = 4 * 60_000;

async function waitForOtherRun(supabase: Sb, jobId: string): Promise<StepResult | null> {
  const deadline = Date.now() + 3 * 60_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const { data } = await supabase.from("resume_results").select("status, error").eq("job_id", jobId).maybeSingle();
    if (!data || data.status === "pending") return null;
    if (data.status === "done") return { ok: true };
    if (data.status === "failed") return { ok: false, message: data.error ?? "Naisha's stuck in traffic. Try again.", reason: "ai" };
  }
  return null;
}

/** Reads the CV if needed, then tailors the résumé. Safe to call again (refresh, retry). */
export async function runTailoring(supabase: Sb, jobId: string, opts: { force?: boolean } = {}): Promise<StepResult> {
  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).maybeSingle();
  if (!job) return { ok: false, message: "We couldn't find this job.", reason: "other" };

  const { data: existing } = await supabase.from("resume_results").select("status, updated_at").eq("job_id", jobId).maybeSingle();
  if (existing?.status === "done" && !opts.force) return { ok: true };
  if (existing?.status === "running" && Date.now() - new Date(existing.updated_at).getTime() < RUNNING_STALE_MS) {
    const other = await waitForOtherRun(supabase, jobId);
    if (other) return other;
  }

  const cv = await ensureCvText(supabase, job);
  if (!cv.ok || !cv.text) return cv.ok ? { ok: false, message: "We couldn't read your CV.", reason: "cv" } : cv;

  const now = () => new Date().toISOString();
  await supabase.from("resume_results").upsert({ job_id: jobId, status: "running", error: null, updated_at: now() }, { onConflict: "job_id" });

  try {
    const sections = parseCv(cv.text);
    const cvText = sectionsToText(sections);
    const ai = await aiJson({
      task: "tailor_resume",
      model: "smart",
      system: SYSTEM,
      user: buildPrompt(job, sections),
      schema,
      maxTokens: 8000,
      timeoutMs: 120_000,
    });
    const keywords = cleanKeywords(ai.keywords, job.jd_text);
    const { changes, discarded } = guardChanges(ai.changes, sections, cvText, job.jd_text, keywords);
    // Skills a change depends on always get a Ghost-check card, even past the usual limit.
    const missing = missingSkills(keywords, cvText);
    for (const s of changes.flatMap((c) => c.needsSkills)) {
      if (!missing.some((m) => m.skill === s)) {
        const k = keywords.find((x) => x.term === s);
        if (k) missing.push({ skill: k.term, importance: k.importance, why: k.why });
      }
    }
    const empty: Choices = { accepted: [], rejected: [], answers: {}, skills: {} };
    const scores = computeScores(sections, keywords, changes, empty, missing);
    const linesChecked = sections.reduce((a, s) => a + s.blocks.length, 0);

    const { error } = await supabase
      .from("resume_results")
      .update({
        status: "done",
        error: null,
        parsed_resume: { sections, audit: { linesChecked, discarded } } as unknown as Json,
        jd_keywords: keywords as unknown as Json,
        changes: changes as unknown as Json,
        missing_skills: missing as unknown as Json,
        accepted: [],
        rejected: [],
        answers: {},
        skill_choices: {},
        ats_before: scores.atsBefore,
        ats_after: scores.atsAfter,
        keywords_before: scores.keywordsBefore,
        keywords_after: scores.keywordsAfter,
        impact_score: impactScore(sections),
        seniority_fit: Math.round(ai.seniority_fit),
        updated_at: now(),
      })
      .eq("job_id", jobId);
    if (error) throw new Error(`save failed: ${error.message}`);
    return { ok: true };
  } catch (err) {
    const message = err instanceof AiError ? err.userMessage : "Naisha's stuck in traffic. Try again.";
    console.error("[resume] tailoring failed:", err instanceof Error ? err.message : err);
    await supabase.from("resume_results").update({ status: "failed", error: message, updated_at: now() }).eq("job_id", jobId);
    return { ok: false, message, reason: "ai" };
  }
}

/** Saves the user's accept/reject/answer/skill choices and the recomputed scores. */
export async function saveChoices(supabase: Sb, jobId: string, input: Choices) {
  const { data: row } = await supabase.from("resume_results").select("*").eq("job_id", jobId).maybeSingle();
  if (!row || row.status !== "done") return { ok: false as const, message: "Tailor your résumé first." };
  const r = readResult(row);
  const ids = new Set(r.changes.map((c) => c.id));
  const skillNames = new Set(r.missing.map((m) => m.skill));
  const choices: Choices = {
    accepted: [...new Set(input.accepted.filter((id) => ids.has(id)))],
    rejected: [...new Set(input.rejected.filter((id) => ids.has(id) && !input.accepted.includes(id)))],
    answers: Object.fromEntries(Object.entries(input.answers).filter(([id, v]) => ids.has(id) && typeof v === "string").map(([id, v]) => [id, v.trim().slice(0, 24)])),
    skills: Object.fromEntries(Object.entries(input.skills).filter(([s, v]) => skillNames.has(s) && (v === "have" || v === "dont"))),
  };
  const scores = computeScores(r.sections, r.keywords, r.changes, choices, r.missing);
  const { error } = await supabase
    .from("resume_results")
    .update({
      accepted: choices.accepted,
      rejected: choices.rejected,
      answers: choices.answers,
      skill_choices: choices.skills,
      ats_after: scores.atsAfter,
      keywords_after: scores.keywordsAfter,
      updated_at: new Date().toISOString(),
    })
    .eq("job_id", jobId);
  if (error) return { ok: false as const, message: "We couldn't save that. Try again." };
  return { ok: true as const };
}
