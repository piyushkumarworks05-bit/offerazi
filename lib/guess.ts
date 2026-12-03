/**
 * Milestone 1: a simple, honest first guess of role and company from the JD and URL.
 * The user confirms or edits both in onboarding step 1. (Milestone 2 swaps in the AI.)
 */

/** Job boards that host many companies: the company is the first part of the path, not the host. */
const JOB_BOARDS = /(^|\.)(greenhouse\.io|lever\.co|ashbyhq\.com|workable\.com|smartrecruiters\.com|recruitee\.com|breezy\.hr|keka\.com|zohorecruit\.(com|in))$/i;
/** Two-part endings such as .co.in, where the company is the label before them. */
const TWO_PART_SUFFIX = /^(co|com|net|org|ac|gov|edu)\.[a-z]{2}$/i;

const titleCase = (s: string) =>
  s
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

/**
 * "careers.paisalabs.in/jobs/1" → "Paisalabs", "www.acme.co.in" → "Acme",
 * "boards.greenhouse.io/acme" → "Acme". Never returns a subdomain like "Careers" or "Jobs".
 */
export function guessCompany(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    if (JOB_BOARDS.test(host)) {
      const first = u.pathname.split("/").filter(Boolean)[0] ?? "";
      return titleCase(decodeURIComponent(first));
    }
    const labels = host.split(".").filter(Boolean);
    if (labels.length < 2) return titleCase(labels[0] ?? "");
    const lastTwo = labels.slice(-2).join(".");
    const base = TWO_PART_SUFFIX.test(lastTwo) && labels.length >= 3 ? labels[labels.length - 3] : labels[labels.length - 2];
    return titleCase(base);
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
