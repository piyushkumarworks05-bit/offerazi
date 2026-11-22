export type Verdict = "HIT" | "SEMI-HIT" | "FLOP";

/** Overall = average of the dimension scores, rounded to 1 decimal. Used everywhere. */
export function overallScore(scores: number[]) {
  if (scores.length === 0) return 0;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(avg * 10) / 10;
}

export function verdictFor(overall: number): Verdict {
  if (overall >= 8) return "HIT";
  if (overall >= 6) return "SEMI-HIT";
  return "FLOP";
}
