/**
 * Shared by the interview room (browser) and the server. No secrets here.
 * The round plans, the transcript shape and the delivery maths (computed in code, never by AI).
 */

export type Round = 1 | 2;

export type Stage = { title: string; mins: number; desc: string; goal: string; q: string; hint: string };

/* Stage order from SPEC.md. Round 1 = 20 minutes, Round 2 = 15 minutes. */
export const PLANS: Record<Round, Stage[]> = {
  1: [
    { title: "Intro", mins: 2, desc: "Warmup & background elevator pitch", goal: "a short self-introduction", q: "Tell me about yourself, in about a minute.", hint: "Present, past, future: what you do now, one proof point, why this role." },
    { title: "Resume deep-dive", mins: 6, desc: "The biggest claim on your CV", goal: "the biggest claim on their CV and exactly what they owned", q: "Walk me through a project on your CV you're proudest of. What exactly did you own?", hint: "Start with your part in one sentence. Then the result, with a number." },
    { title: "Projects", mins: 5, desc: "How you measure what you ship", goal: "how they measure the impact of work they ship", q: "How would you measure whether a new feature is working?", hint: "Name one main metric, one guardrail metric, and how long you'd wait." },
    { title: "Role questions", mins: 5, desc: "Product execution, trade-offs, edge cases", goal: "a realistic trade-off from the job description", q: "Two teams need the same engineer this sprint. How do you decide?", hint: "Say what you'd compare (impact, deadline, risk), then make the call." },
    { title: "Wrap-up", mins: 2, desc: "Reverse questions for Naisha & debrief", goal: "the candidate's own questions about the role", q: "What would you like to ask me about the role?", hint: "Ask one question about how success is measured in the first 90 days." },
  ],
  2: [
    { title: "Intro", mins: 2, desc: "Warmup & why this company", goal: "why they want this company", q: "Why do you want to work here?", hint: "One thing about the company, one thing about the role, one thing about you." },
    { title: "Motivation", mins: 3, desc: "Where you're headed next", goal: "where they want to be in two years and why", q: "Where do you see yourself in two years?", hint: "Show ambition that fits this role, not a jump away from it." },
    { title: "Behavioural", mins: 3, desc: "Conflict and how you handle it", goal: "a real disagreement and how they handled it", q: "Tell me about a time you disagreed with a teammate.", hint: "Situation, what you did, what changed. Keep it calm and specific." },
    { title: "Culture fit", mins: 3, desc: "How you work with others", goal: "feedback they received and what they changed", q: "Tell me about feedback that changed how you work.", hint: "Name the feedback, what you changed, and the result." },
    { title: "Salary/notice", mins: 2, desc: "Expectations and joining date", goal: "salary expectations and notice period", q: "What are your salary expectations, and what's your notice period?", hint: "Give a researched range, not one number, and an honest joining date." },
    { title: "Wrap-up", mins: 2, desc: "Reverse questions for Naisha & debrief", goal: "the candidate's own questions about the team", q: "What would you like to ask me about the team?", hint: "Ask how the team celebrates wins or handles misses." },
  ],
};

export const LIMIT_SEC: Record<Round, number> = { 1: 20 * 60, 2: 15 * 60 };
/** Answers per stage before Naisha must move on (the opener plus up to two follow-ups). */
export const MAX_ANSWERS_PER_STAGE = 3;
export const TARGET_ANSWER_SEC = 90;
export const LONG_PAUSE_SEC = 4;

export type Turn = {
  who: "naisha" | "you";
  text: string;
  /** Seconds from the start of the round. */
  at: number;
  stage: number;
  /** Your answers only: how long you spoke (or typed), in seconds. */
  dur?: number;
  /** Your answers only: silences longer than 4 s inside the answer, in seconds. */
  pauses?: number[];
  /** Your answers only: spoken or typed. */
  mode?: "voice" | "text";
};

export function mmss(s: number) {
  const t = Math.max(0, Math.round(s));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export function stageEnds(round: Round) {
  let sum = 0;
  return PLANS[round].map((s) => (sum += s.mins * 60));
}

/* ───────────── delivery maths ───────────── */

export const FILLERS = ["basically", "like", "actually", "umm", "you know"] as const;
export type Filler = (typeof FILLERS)[number];

/** "like" only counts as a filler when it isn't doing real work ("I'd like to", "looks like", "like Zomato"). */
const LIKE_KEEP = /(would|'d|i|we|you|they|feel|feels|felt|look|looks|looked|something|just|more|much|sounds|seems)\s+like$/;

export function countFillers(text: string): Record<Filler, number> {
  const out: Record<Filler, number> = { basically: 0, like: 0, actually: 0, umm: 0, "you know": 0 };
  const t = text.toLowerCase().replace(/[’']/g, "'");
  out.basically = (t.match(/\bbasically\b/g) ?? []).length;
  out.actually = (t.match(/\bactually\b/g) ?? []).length;
  out.umm = (t.match(/\b(u+m+|u+h+m*|e+r+m+|hmm+)\b/g) ?? []).length;
  out["you know"] = (t.match(/\byou know\b(?!\s+(what|how|why|that|the|about|if|when|where))/g) ?? []).length;
  for (const m of t.matchAll(/\blike\b/g)) {
    const before = t.slice(Math.max(0, (m.index ?? 0) - 20), (m.index ?? 0) + 4);
    const next = t.slice((m.index ?? 0) + 4, (m.index ?? 0) + 8);
    if (LIKE_KEEP.test(before.trim())) continue;
    if (/^\s+to\b/.test(next)) continue;
    out.like += 1;
  }
  return out;
}

export const wordCount = (text: string) => text.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;

/** Numbers said in an answer ("40%", "₹2 lakh", "three") count as metrics cited. */
export function metricsCited(text: string) {
  return (text.match(/\d[\d,.]*\s*(%|percent|x|k|l|lakh|lakhs|crore|cr|million|mn|m|hours?|days?|weeks?|months?|years?|users?|people)?/gi) ?? []).length;
}

export type DeliveryStats = {
  answers: number;
  /** Words per minute across spoken answers; null when every answer was typed. */
  wpm: number | null;
  fillers: Record<Filler, number>;
  fillerTotal: number;
  topFiller: Filler | null;
  /** Fillers per minute of speaking; null when typed. */
  fillersPerMin: number | null;
  longPauses: number;
  maxPause: number;
  /** Average answer length in seconds. */
  avgAnswerSec: number;
  metrics: number;
  typed: boolean;
};

export function deliveryStats(transcript: Turn[]): DeliveryStats {
  const yours = transcript.filter((t) => t.who === "you" && t.text.trim());
  const spoken = yours.filter((t) => t.mode !== "text");
  const fillers = yours.reduce(
    (acc, t) => {
      const c = countFillers(t.text);
      for (const f of FILLERS) acc[f] += c[f];
      return acc;
    },
    { basically: 0, like: 0, actually: 0, umm: 0, "you know": 0 } as Record<Filler, number>,
  );
  const fillerTotal = FILLERS.reduce((a, f) => a + fillers[f], 0);
  const topFiller = fillerTotal ? FILLERS.reduce((best, f) => (fillers[f] > fillers[best] ? f : best), FILLERS[0]) : null;
  const spokenSec = spoken.reduce((a, t) => a + Math.max(0, t.dur ?? 0), 0);
  const spokenWords = spoken.reduce((a, t) => a + wordCount(t.text), 0);
  const pauses = yours.flatMap((t) => (t.pauses ?? []).filter((p) => p > LONG_PAUSE_SEC));
  const totalSec = yours.reduce((a, t) => a + Math.max(0, t.dur ?? 0), 0);
  return {
    answers: yours.length,
    wpm: spokenSec >= 5 ? Math.round(spokenWords / (spokenSec / 60)) : null,
    fillers,
    fillerTotal,
    topFiller,
    fillersPerMin: spokenSec >= 5 ? Math.round((fillerTotal / (spokenSec / 60)) * 10) / 10 : null,
    longPauses: pauses.length,
    maxPause: pauses.length ? Math.round(Math.max(...pauses) * 10) / 10 : 0,
    avgAnswerSec: yours.length ? Math.round(totalSec / yours.length) : 0,
    metrics: yours.reduce((a, t) => a + metricsCited(t.text), 0),
    typed: spoken.length === 0,
  };
}

export function paceLabel(wpm: number | null) {
  if (wpm === null) return "Typed";
  if (wpm < 110) return "Too slow";
  if (wpm > 165) return "Too fast";
  if (wpm >= 130 && wpm <= 150) return "Spot on";
  return "Close";
}

export function durationLabel(sec: number) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  return m ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`;
}

/* ───────────── scorecard shape (stored in the scorecards table) ───────────── */

export const DIMENSIONS = [
  { key: "content", label: "Content" },
  { key: "structure", label: "Structure" },
  { key: "clarity", label: "Clarity" },
  { key: "delivery", label: "Delivery" },
  { key: "confidence", label: "Confidence" },
  { key: "resume_ownership", label: "Resume Ownership" },
  { key: "company_knowledge", label: "Company Knowledge" },
] as const;
export type DimensionKey = (typeof DIMENSIONS)[number]["key"];

export type Dimension = { key: DimensionKey; label: string; score: number; quote: string | null; at: number | null; note: string };
export type Inconsistency = { said: string; cv: string; at: number | null; fix: string };
export type TopFix = { title: string; why: string; tag: string; drill: string[]; drilled?: string[] };
export type DirectorsCut = { at: number | null; question: string; before: string; after: string; note: string };
export type Moment = { at: number | null; text: string };

export type ScorecardData = {
  overall: number;
  verdict: "HIT" | "SEMI-HIT" | "FLOP";
  archetype: string;
  headline: string;
  dimensions: Dimension[];
  delivery: DeliveryStats & { durationSec: number; strongest: Moment | null; weakest: Moment | null };
  inconsistencies: Inconsistency[];
  topFixes: TopFix[];
  directorsCut: DirectorsCut[];
};
