/**
 * Milestone 1: a simple, honest first guess of role and company from the JD and URL.
 * The user confirms or edits both in onboarding step 1. (Milestone 2 swaps in the AI.)
 */

export function guessCompany(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "");
    const base = host.split(".")[0] ?? "";
    return base
      .split(/[-_]/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  } catch {
    return "";
  }
}

const ROLE_LABEL = /^(?:job\s*title|role|position|title|designation)\s*[:\-–]\s*(.{3,80})$/i;
const ROLE_PHRASE =
  /(?:hiring|looking for|seeking|searching for)\s+(?:an?\s+|the\s+|our\s+)?(?:talented\s+|passionate\s+|experienced\s+)?([A-Z][\w/&+.\- ]{2,60}?)(?:\s+(?:to|who|with|at|in|for)\b|[.,!\n])/;

export function guessRole(jd: string): string {
  const lines = jd
    .split(/\r?\n/)
    .map((l) => l.trim().replace(/^[#*\-•\s]+/, ""))
    .filter(Boolean);
  for (const line of lines.slice(0, 15)) {
    const m = line.match(ROLE_LABEL);
    if (m) return tidy(m[1]);
  }
  const phrase = jd.match(ROLE_PHRASE);
  if (phrase) return tidy(phrase[1]);
  const first = lines[0];
  if (first && first.length <= 60 && !/[.!?]$/.test(first)) return tidy(first);
  return "";
}

function tidy(s: string) {
  return s.replace(/\s+/g, " ").replace(/[.,:;\-–]+$/, "").trim().slice(0, 80);
}
