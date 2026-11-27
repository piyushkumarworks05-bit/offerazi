/** Shared by the server (lib/questions.ts) and the Questions screen. No secrets here. */

export const CATEGORIES = ["role", "resume", "behavioural", "company"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Honest labels: where each question really comes from. */
export const SOURCE_LABEL: Record<Category, string> = {
  role: "Role-specific",
  resume: "From your CV",
  behavioural: "Behavioural",
  company: "Company-specific",
};

/** Practising this many questions finishes the Questions step (readiness +25). */
export const PRACTISE_GOAL = 10;
/** Below this overall score an answer goes on the weak-spot list. */
export const WEAK_BELOW = 6;
/** Scoring this or more unlocks the model answer. */
export const MODEL_UNLOCK = 7;
/** Shortest answer Naisha will judge. */
export const MIN_WORDS = 20;

export type Feedback = {
  overall: number;
  scores: { structure: number; specificity: number; relevance: number; confidence: number };
  verdict: string;
  strengths: string[];
  fixes: string[];
};

/** What the Questions screen gets for each question. */
export type BankQuestion = {
  id: string;
  category: Category;
  text: string;
  why: string | null;
  practised: boolean;
  weak: boolean;
  attempts: number;
  best: number | null;
  hint: string | null;
  modelAnswer: string | null;
  /** Where the question came from, e.g. "From your mock round"; null uses the category's label. */
  label: string | null;
};

export const isCategory = (v: string): v is Category => (CATEGORIES as readonly string[]).includes(v);
