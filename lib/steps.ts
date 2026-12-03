export const STEPS = ["overview", "resume", "company", "questions", "interview", "scorecard"] as const;
export type Step = (typeof STEPS)[number];
export type StepStatus = "not_started" | "in_progress" | "done";

export const STEP_META: Record<Step, { label: string; title: string; icon: string }> = {
  overview: { label: "Overview", title: "Overview", icon: "space_dashboard" },
  resume: { label: "Résumé", title: "Résumé", icon: "description" },
  company: { label: "Company", title: "Company brief", icon: "apartment" },
  questions: { label: "Questions", title: "Questions", icon: "quiz" },
  interview: { label: "Mock interview", title: "Mock interview", icon: "videocam" },
  scorecard: { label: "Scorecard", title: "Scorecard", icon: "receipt_long" },
};

/** The prep steps the user works through (Overview is the home, not a step). */
export const PREP_STEPS = STEPS.slice(1) as readonly Exclude<Step, "overview">[];

/** "Step n of 5" number for a prep step; 0 for Overview. One source for the sidebar and every page. */
export function stepNumber(step: Step): number {
  return STEPS.indexOf(step);
}

export function isStep(value: string): value is Step {
  return (STEPS as readonly string[]).includes(value);
}

export function stepHref(jobId: string, step: Step) {
  return `/app/jobs/${jobId}/${step}`;
}

export function prevStep(step: Step): Step | null {
  const i = STEPS.indexOf(step);
  return i > 0 ? STEPS[i - 1] : null;
}

export function nextStep(step: Step): Step | null {
  const i = STEPS.indexOf(step);
  return i < STEPS.length - 1 ? STEPS[i + 1] : null;
}

export type ProgressMap = Record<Step, StepStatus>;

export type ReadinessInput = {
  progress: ProgressMap;
  round1Done: boolean;
  round2Done: boolean;
};

/**
 * Readiness % (spec): résumé done 20, company read 15, questions 25, Round 1 20, Round 2 20.
 * The sidebar and the Overview both use this, so they always match.
 */
export function readiness({ progress, round1Done, round2Done }: ReadinessInput) {
  const parts = [
    { key: "resume", label: "Résumé tailored", weight: 20, done: progress.resume === "done" },
    { key: "company", label: "Company brief read", weight: 15, done: progress.company === "done" },
    { key: "questions", label: "Questions practised", weight: 25, done: progress.questions === "done" },
    { key: "round1", label: "Mock Round 1", weight: 20, done: round1Done },
    { key: "round2", label: "Mock Round 2", weight: 20, done: round2Done },
  ];
  const percent = parts.reduce((sum, p) => sum + (p.done ? p.weight : 0), 0);
  return { percent, parts };
}

/** The first step (after Overview) that isn't done yet: where "Continue" goes. */
export function nextUnfinished(progress: ProgressMap, scorecardUnlocked: boolean): Step {
  for (const s of STEPS.slice(1)) {
    if (s === "scorecard" && !scorecardUnlocked) continue;
    if (progress[s] !== "done") return s;
  }
  return "interview";
}

export function daysUntil(dateIso: string | null): number | null {
  if (!dateIso) return null;
  const [y, m, d] = dateIso.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

export function premiereLabel(dateIso: string | null): string | null {
  const days = daysUntil(dateIso);
  if (days === null) return null;
  if (days > 1) return `Premiere in ${days} days`;
  if (days === 1) return "Premiere tomorrow";
  if (days === 0) return "Premiere today";
  return "Premiere has passed";
}
