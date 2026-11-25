import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AiError, aiJson } from "@/lib/ai";
import type { CompanyBriefRow, Database, Json } from "@/lib/database.types";
import type { StepResult } from "@/lib/resume";
import { readCompanySite, type SitePage } from "@/lib/site";

type Sb = SupabaseClient<Database>;

/* ───────────── saved shape (also what the page reads) ───────────── */

export type Source = { id: string; url: string; title: string };
export type Fact = { text: string; source: string };
export type Person = { name: string; title: string; source: string };
export type Dated = { date: string; text: string; source: string };
export type BriefSections = {
  plot: { facts: Fact[]; metric: { label: string; value: string; source: string } | null; missing: string | null };
  cast: { people: Person[]; facts: Fact[]; missing: string | null };
  box_office: { facts: Fact[]; missing: string | null };
  breaking: { items: Dated[]; missing: string | null };
  rivals: { names: string[]; edge: Fact | null; missing: string | null };
  off_camera: { facts: Fact[]; missing: string | null };
};
export type TalkingPoint = { title: string; text: string };
export type QuizItem = { q: string; options: string[]; answer: number; explain: string };

export type Brief = {
  sections: BriefSections;
  sources: Source[];
  talkingPoints: TalkingPoint[];
  questionsToAsk: string[];
  quiz: QuizItem[];
  cited: number;
};

/* ───────────── the AI's answer ───────────── */

const fact = z.object({ text: z.string().min(3), source: z.string() });
const missing = z.string().nullish().transform((v) => (v && v.trim() ? v.trim() : null));
const schema = z.object({
  plot: z.object({
    facts: z.array(fact).default([]),
    metric: z.object({ label: z.string(), value: z.string(), source: z.string() }).nullish(),
    missing,
  }),
  cast: z.object({ people: z.array(z.object({ name: z.string(), title: z.string().default(""), source: z.string() })).default([]), facts: z.array(fact).default([]), missing }),
  box_office: z.object({ facts: z.array(fact).default([]), missing }),
  breaking: z.object({ items: z.array(z.object({ date: z.string(), text: z.string(), source: z.string() })).default([]), missing }),
  rivals: z.object({ names: z.array(z.string()).default([]), edge: fact.nullish(), missing }),
  off_camera: z.object({ facts: z.array(fact).default([]), missing }),
  talking_points: z.array(z.object({ title: z.string(), text: z.string() })).min(1),
  questions_to_ask: z.array(z.string().min(8)).min(3),
  quiz: z
    .array(z.object({ q: z.string(), options: z.array(z.string()).min(3).max(4), answer: z.coerce.number().int().min(0).max(3), explain: z.string().default("") }))
    .default([]),
});
type AiBrief = z.infer<typeof schema>;

const SYSTEM = `You are the research desk inside Offerazi, an interview-prep app for job seekers in India.
You write a company brief using ONLY the website pages you are given.

HARD RULES (breaking any of them makes the whole answer useless):
- Every fact must come from one of the pages. Put that page's id (like "P2") in "source".
- Never use outside knowledge, guesses or rumours. No funding, people, numbers, dates or rivals that the pages don't state.
- Copy numbers exactly as the page writes them.
- If the pages don't cover a section, leave its list empty and write what is missing in "missing", like "Funding isn't on their website."
- Talking points connect the candidate's REAL CV to this company. Never claim experience the CV doesn't show.
- Plain, short English. No hype words, no emojis.`;

function buildPrompt(company: string, role: string, jd: string, cv: string | null, pages: (SitePage & { id: string })[]) {
  return `Company: ${company}
Role: ${role}

Website pages:
${pages.map((p) => `<<PAGE ${p.id}>> ${p.url} | ${p.title}\n${p.text}\n<</PAGE>>`).join("\n")}

Job description:
<<JD>>
${jd.slice(0, 6000)}
<</JD>>

Candidate CV:
<<CV>>
${(cv ?? "(no CV available)").slice(0, 8000)}
<</CV>>

Return JSON with exactly these keys:
{
  "plot": { "facts": [ {"text": "what they do / who for / how", "source": "P1"} ], "metric": null or {"label": "short label", "value": "number as written", "source": "P1"}, "missing": null or "what isn't stated" },
  "cast": { "people": [ {"name": "as written", "title": "their role", "source": "P2"} ], "facts": [ team size, offices… ], "missing": null or "…" },
  "box_office": { "facts": [ funding, investors, customers, scale ], "missing": null or "…" },
  "breaking": { "items": [ {"date": "Mon YYYY as on the page", "text": "launch / news", "source": "P4"} ], "missing": null or "…" },
  "rivals": { "names": [ only competitors the pages name ], "edge": null or {"text": "what they say makes them different", "source": "P1"}, "missing": null or "…" },
  "off_camera": { "facts": [ culture, values, how they work, hiring process ], "missing": null or "…" },
  "talking_points": [ {"title": "3-5 words", "text": "under 35 words linking a real CV line to a fact above"} ] (exactly 3),
  "questions_to_ask": [ "smart question for the interviewer, based on the facts" ] (exactly 5),
  "quiz": [ {"q": "question about a fact above", "options": ["4 short choices"], "answer": 0-3, "explain": "one line, citing the fact"} ] (exactly 5)
}
Give 1 to 4 facts per section, most useful first, each under 30 words.`;
}

/* ───────────── no-invention guard ───────────── */

const numbersIn = (s: string) => (s.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[,.]+$/, "").replace(/,/g, "")).filter(Boolean);
const flat = (s: string) => s.toLowerCase().replace(/,/g, "").replace(/\s+/g, " ");

function makeGuard(pages: (SitePage & { id: string })[]) {
  const byId = new Map(pages.map((p) => [p.id.toUpperCase(), flat(`${p.title}\n${p.text}`)]));
  const all = flat(pages.map((p) => p.text).join("\n"));
  let dropped = 0;
  const ok = (text: string, source: string) => {
    const page = byId.get(source.trim().toUpperCase());
    const good = !!page && numbersIn(text).every((n) => page.includes(n));
    if (!good) dropped++;
    return good;
  };
  return {
    facts: (list: { text: string; source: string }[], max = 4) => list.filter((f) => ok(f.text, f.source)).slice(0, max).map((f) => ({ text: f.text.trim(), source: f.source.trim().toUpperCase() })),
    fact: (f: { text: string; source: string } | null | undefined) => (f && ok(f.text, f.source) ? { text: f.text.trim(), source: f.source.trim().toUpperCase() } : null),
    named: (name: string, source?: string) => {
      const page = source ? byId.get(source.trim().toUpperCase()) : all;
      const good = !!page && name.trim().length > 1 && page.includes(flat(name.trim()));
      if (!good) dropped++;
      return good;
    },
    dropped: () => dropped,
  };
}

function guardBrief(ai: AiBrief, pages: (SitePage & { id: string })[]): Omit<Brief, "sources" | "cited"> & { dropped: number } {
  const g = makeGuard(pages);
  const metric = ai.plot.metric && g.fact({ text: `${ai.plot.metric.label} ${ai.plot.metric.value}`, source: ai.plot.metric.source }) ? { ...ai.plot.metric, source: ai.plot.metric.source.toUpperCase() } : null;
  const sections: BriefSections = {
    plot: { facts: g.facts(ai.plot.facts, 3), metric, missing: ai.plot.missing },
    cast: {
      people: ai.cast.people.filter((p) => g.named(p.name, p.source)).slice(0, 4).map((p) => ({ name: p.name.trim(), title: p.title.trim(), source: p.source.toUpperCase() })),
      facts: g.facts(ai.cast.facts, 2),
      missing: ai.cast.missing,
    },
    box_office: { facts: g.facts(ai.box_office.facts, 3), missing: ai.box_office.missing },
    breaking: {
      items: ai.breaking.items.filter((d) => g.fact({ text: `${d.date} ${d.text}`, source: d.source })).slice(0, 3).map((d) => ({ ...d, source: d.source.toUpperCase() })),
      missing: ai.breaking.missing,
    },
    rivals: { names: ai.rivals.names.filter((n) => g.named(n)).slice(0, 4), edge: g.fact(ai.rivals.edge), missing: ai.rivals.missing },
    off_camera: { facts: g.facts(ai.off_camera.facts, 3), missing: ai.off_camera.missing },
  };
  // A section that lost everything says so honestly.
  const empty = "Couldn't verify this from their website. We're not guessing.";
  if (!sections.plot.facts.length) sections.plot.missing ??= empty;
  if (!sections.cast.people.length && !sections.cast.facts.length) sections.cast.missing ??= empty;
  if (!sections.box_office.facts.length) sections.box_office.missing ??= empty;
  if (!sections.breaking.items.length) sections.breaking.missing ??= empty;
  if (!sections.rivals.names.length && !sections.rivals.edge) sections.rivals.missing ??= empty;
  if (!sections.off_camera.facts.length) sections.off_camera.missing ??= empty;

  const quiz = ai.quiz
    .filter((q) => q.answer < q.options.length && new Set(q.options.map((o) => o.trim().toLowerCase())).size === q.options.length)
    .slice(0, 5);
  return {
    sections,
    talkingPoints: ai.talking_points.slice(0, 3),
    questionsToAsk: ai.questions_to_ask.slice(0, 5),
    quiz,
    dropped: g.dropped(),
  };
}

export function countCited(s: BriefSections) {
  return (
    s.plot.facts.length + (s.plot.metric ? 1 : 0) + s.cast.people.length + s.cast.facts.length + s.box_office.facts.length + s.breaking.items.length + s.rivals.names.length + (s.rivals.edge ? 1 : 0) + s.off_camera.facts.length
  );
}

/** Reads a saved brief (jsonb columns) into typed data. */
export function readBrief(row: CompanyBriefRow): Brief | null {
  if (row.status !== "done") return null;
  const sections = row.sections as unknown as BriefSections;
  if (!sections?.plot) return null;
  return {
    sections,
    sources: (row.sources ?? []) as unknown as Source[],
    talkingPoints: (row.talking_points ?? []) as unknown as TalkingPoint[],
    questionsToAsk: (row.questions_to_ask ?? []) as unknown as string[],
    quiz: (row.quiz ?? []) as unknown as QuizItem[],
    cited: countCited(sections),
  };
}

/** A short plain-text version of the brief, for the question writer and (later) the interviewer. */
export function briefAsText(b: Brief) {
  const s = b.sections;
  return [
    ...s.plot.facts.map((f) => f.text),
    ...s.cast.people.map((p) => `${p.name}, ${p.title}`),
    ...s.cast.facts.map((f) => f.text),
    ...s.box_office.facts.map((f) => f.text),
    ...s.breaking.items.map((d) => `${d.date}: ${d.text}`),
    ...(s.rivals.names.length ? [`Competitors named: ${s.rivals.names.join(", ")}`] : []),
    ...(s.rivals.edge ? [s.rivals.edge.text] : []),
    ...s.off_camera.facts.map((f) => f.text),
  ]
    .map((l) => `- ${l}`)
    .join("\n");
}

/* ───────────── the run ───────────── */

const RUNNING_STALE_MS = 4 * 60_000;

async function waitForOtherRun(supabase: Sb, jobId: string): Promise<StepResult | null> {
  const deadline = Date.now() + 3 * 60_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 2500));
    const { data } = await supabase.from("company_briefs").select("status, error").eq("job_id", jobId).maybeSingle();
    if (!data || data.status === "pending") return null;
    if (data.status === "done") return { ok: true };
    if (data.status === "failed") return { ok: false, message: data.error ?? "Naisha's stuck in traffic. Try again.", reason: "ai" };
  }
  return null;
}

/** Reads the company's website and writes the brief. Safe to call again (refresh, retry). */
export async function runBrief(supabase: Sb, jobId: string, opts: { force?: boolean } = {}): Promise<StepResult> {
  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).maybeSingle();
  if (!job) return { ok: false, message: "We couldn't find this job.", reason: "other" };

  const { data: existing } = await supabase.from("company_briefs").select("status, updated_at").eq("job_id", jobId).maybeSingle();
  if (existing?.status === "done" && !opts.force) return { ok: true };
  if (existing?.status === "running" && Date.now() - new Date(existing.updated_at).getTime() < RUNNING_STALE_MS) {
    const other = await waitForOtherRun(supabase, jobId);
    if (other) return other;
  }

  const now = () => new Date().toISOString();
  await supabase.from("company_briefs").upsert({ job_id: jobId, status: "running", error: null, updated_at: now() }, { onConflict: "job_id" });
  const fail = async (message: string, reason: "ai" | "site") => {
    await supabase.from("company_briefs").update({ status: "failed", error: message, updated_at: now() }).eq("job_id", jobId);
    return { ok: false as const, message, reason };
  };

  const site = await readCompanySite(job.company_url);
  if (!site.ok) return fail(site.message, "site");
  const pages = site.pages.map((p, i) => ({ ...p, id: `P${i + 1}` }));

  try {
    const ai = await aiJson({
      task: "company_brief",
      model: "smart",
      system: SYSTEM,
      user: buildPrompt(job.company_name, job.role_title, job.jd_text, job.cv_text, pages),
      schema,
      maxTokens: 6000,
      timeoutMs: 120_000,
    });
    const brief = guardBrief(ai, pages);
    const sources: Source[] = pages.map((p) => ({ id: p.id, url: p.url, title: p.title }));
    if (brief.dropped) console.info(`[company] guard dropped ${brief.dropped} unsupported item(s)`);
    const { error } = await supabase
      .from("company_briefs")
      .update({
        status: "done",
        error: null,
        site_url: site.site,
        sections: brief.sections as unknown as Json,
        sources: sources as unknown as Json,
        talking_points: brief.talkingPoints as unknown as Json,
        questions_to_ask: brief.questionsToAsk as unknown as Json,
        quiz: brief.quiz as unknown as Json,
        quiz_score: null,
        updated_at: now(),
      })
      .eq("job_id", jobId);
    if (error) throw new Error(`save failed: ${error.message}`);
    return { ok: true };
  } catch (err) {
    console.error("[company] brief failed:", err instanceof Error ? err.message : err);
    return fail(err instanceof AiError ? err.userMessage : "Naisha's stuck in traffic. Try again.", "ai");
  }
}
