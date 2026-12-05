/**
 * Resume logic shared by the server and the browser (no secrets, no AI here).
 * - Splits CV text into sections and blocks (bullets / lines), wording kept as-is.
 * - Guards AI suggestions so nothing is invented (see guardChanges).
 * - Computes every score in code, so the Resume page, the exports and Overview always agree.
 */

export type Block = { id: string; text: string; bullet: boolean };
export type Section = { heading: string | null; blocks: Block[] };
export type Importance = "must" | "nice";
export type Keyword = { term: string; aliases: string[]; importance: Importance; why: string };
export type MissingSkill = { skill: string; importance: Importance; why: string };
export type Change = {
  id: string;
  blockId: string;
  section: string;
  kind: string;
  before: string;
  /** May contain one "[NUMBER]" blank the user must fill in. */
  after: string;
  reason: string;
  keywords: string[];
  /** Question shown when the tailored line needs a number the CV doesn't give. */
  needsNumber: string | null;
  /** JD skills this line adds that the CV doesn't show; usable only once the user confirms them. */
  needsSkills: string[];
};
export type SkillChoice = "have" | "dont";
export type Choices = {
  accepted: string[];
  rejected: string[];
  answers: Record<string, string>;
  skills: Record<string, SkillChoice>;
};
export type Scores = {
  atsBefore: number;
  atsAfter: number;
  keywordsBefore: number;
  keywordsAfter: number;
  keywordsFoundAfter: number;
  keywordsTotal: number;
  impactBefore: number;
  impactAfter: number;
};

export const NUMBER_BLANK = "[NUMBER]";
export const DEFAULT_NUMBER_QUESTION = "By how much? Add the number.";
export const MAX_CHANGES = 15;

/* ───────────── text helpers ───────────── */

export function normalize(s: string) {
  return s
    .normalize("NFKC")
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const key = (s: string) => normalize(s).toLowerCase();

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** True if `term` appears in `text` as a whole word/phrase (case-insensitive). */
export function hasPhrase(text: string, term: string) {
  const t = key(term);
  if (!t) return false;
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(t)}($|[^a-z0-9])`).test(key(text));
}

export function hasKeyword(text: string, kw: Pick<Keyword, "term" | "aliases">) {
  return [kw.term, ...kw.aliases].some((t) => hasPhrase(text, t));
}

/** Numbers like 12, 3.2, 180,000 → "12", "3.2", "180000". */
export function numbersIn(text: string) {
  return (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ""));
}

/* ───────────── CV → sections ───────────── */

const HEADING_WORDS =
  /^(summary|profile|professional summary|objective|about me|experience|work experience|professional experience|employment|employment history|internships?|projects?|education|academics|skills|technical skills|key skills|core skills|certifications?|courses|achievements|awards|honou?rs|languages|interests|hobbies|publications|volunteering|volunteer experience|leadership|positions of responsibility|extracurricular activities|activities|tools|contact)$/i;
const BULLET = /^[•\-*▪●◦–·‣⁃■□➢➤✓✔]\s*/;

function isHeading(line: string) {
  const clean = line.replace(/[:|]+$/, "").trim();
  if (clean.length === 0 || clean.length > 40) return false;
  if (HEADING_WORDS.test(clean)) return true;
  const letters = clean.replace(/[^A-Za-z]/g, "");
  return letters.length >= 4 && letters === letters.toUpperCase() && !/[.,@]/.test(clean) && clean.split(" ").length <= 4;
}

/** Splits extracted CV text into sections of blocks. Wrapped bullet lines are joined back together. */
export function parseCv(text: string): Section[] {
  const lines = text.split(/\r?\n/).map((l) => normalize(l)).filter(Boolean);
  const sections: Section[] = [{ heading: null, blocks: [] }];
  let n = 0;
  for (const line of lines) {
    const current = sections[sections.length - 1];
    if (isHeading(line) && (sections.length > 1 || current.blocks.length > 0)) {
      sections.push({ heading: line.replace(/[:|]+$/, "").trim(), blocks: [] });
      continue;
    }
    const bullet = BULLET.test(line);
    const body = line.replace(BULLET, "").trim();
    if (!body) continue;
    const prev = current.blocks[current.blocks.length - 1];
    // A wrapped line continues the previous block (never in the name/contact area at the top).
    const continues =
      prev &&
      !bullet &&
      current.heading !== null &&
      !/[@|]/.test(body) &&
      (prev.bullet || prev.text.length > 60) &&
      !/[.!?:;)]$/.test(prev.text) &&
      (/^[a-z(&,]/.test(body) || body.length < 120);
    if (continues) {
      prev.text = `${prev.text} ${body}`;
    } else {
      current.blocks.push({ id: `b${++n}`, text: body, bullet });
    }
  }
  return sections.filter((s) => s.heading !== null || s.blocks.length > 0);
}

export function sectionsToText(sections: Section[]) {
  return sections.map((s) => [s.heading ?? "", ...s.blocks.map((b) => b.text)].join("\n")).join("\n");
}

/** The CV as numbered lines for the AI prompt ("b3: ..."), headings marked with ##. */
export function sectionsForPrompt(sections: Section[]) {
  return sections
    .map((s) => [s.heading ? `## ${s.heading}` : "## (top of CV)", ...s.blocks.map((b) => `${b.id}: ${b.text}`)].join("\n"))
    .join("\n\n");
}

function findBlock(sections: Section[], blockId: string) {
  for (const s of sections) for (const b of s.blocks) if (b.id === blockId) return { section: s, block: b };
  return null;
}

/* ───────────── keywords ───────────── */

/** Keeps only keywords that really appear in the job description, deduped, max 30. */
export function cleanKeywords(raw: Keyword[], jdText: string): Keyword[] {
  const seen = new Set<string>();
  const out: Keyword[] = [];
  for (const k of raw) {
    const term = normalize(k.term).slice(0, 60);
    if (!term || seen.has(key(term))) continue;
    const aliases = k.aliases.map((a) => normalize(a).slice(0, 60)).filter(Boolean).slice(0, 5);
    if (!hasKeyword(jdText, { term, aliases })) continue;
    seen.add(key(term));
    out.push({ term, aliases, importance: k.importance, why: normalize(k.why).slice(0, 160) });
    if (out.length >= 30) break;
  }
  return out;
}

/** JD skills the CV doesn't show. Must-haves first. */
export function missingSkills(keywords: Keyword[], cvText: string, max = 8): MissingSkill[] {
  return keywords
    .filter((k) => !hasKeyword(cvText, k))
    .sort((a, b) => (a.importance === b.importance ? 0 : a.importance === "must" ? -1 : 1))
    .slice(0, max)
    .map((k) => ({ skill: k.term, importance: k.importance, why: k.why }));
}

/* ───────────── the no-invention guard ───────────── */

export type RawChange = { block: string; before: string; after: string; reason: string; kind: string; question?: string | null };

/**
 * Turns AI suggestions into safe changes. Discards a change when:
 * - its "before" isn't really in the CV,
 * - it adds a name (employer, tool, place) found in neither the CV nor the job description,
 * - it adds more than one number the CV doesn't have.
 * One new number becomes a "[NUMBER]" blank the user fills in. A JD skill the CV doesn't show
 * makes the change wait for the user to confirm they have that skill.
 */
export function guardChanges(raw: RawChange[], sections: Section[], cvText: string, jdText: string, keywords: Keyword[]) {
  const cvNumbers = new Set(numbersIn(cvText));
  const known = `${cvText}\n${jdText}`;
  const usedBlocks = new Set<string>();
  const changes: Change[] = [];
  let discarded = 0;

  for (const r of raw) {
    const before = normalize(r.before);
    let after = normalize(r.after).replace(/\[(?:number|x|n|#|\d+%?|amount|value)\]/gi, NUMBER_BLANK);

    // 1. "before" must be real CV text (the stated block first, then any block).
    let hit = findBlock(sections, r.block.trim());
    if (!hit || !key(hit.block.text).includes(key(before))) {
      hit = null;
      for (const s of sections) for (const b of s.blocks) if (!hit && key(b.text).includes(key(before))) hit = { section: s, block: b };
    }
    if (!hit || before.length < 12 || after.length < 12 || after.length > 400 || key(before) === key(after) || usedBlocks.has(hit.block.id)) {
      discarded++;
      continue;
    }

    // 2. No new names: capitalised words (not starting a sentence) must already be in the CV or JD.
    const words = [...after.matchAll(/(^|[.!?]\s+|\s)([A-Z][A-Za-z0-9&+#.\-]*[A-Za-z0-9+#])/g)];
    const inventedName = words.some((m) => {
      const startsSentence = m.index === 0 || /[.!?]\s+$/.test(m[1]);
      const w = m[2];
      if (startsSentence || w === "NUMBER" || w.length < 2) return false;
      return !hasPhrase(known, w);
    });
    if (inventedName) {
      discarded++;
      continue;
    }

    // 3. Numbers: every number must already be in the CV; one new one becomes a blank to fill in.
    for (const n of numbersIn(after)) {
      if (!cvNumbers.has(n)) after = after.replace(new RegExp(`(?<![\\d.,])${escapeRegExp(n).replace(/\\\./g, "[.,]")}(?![\\d])`), NUMBER_BLANK);
    }
    // A number written with commas ("180,000") may survive the replace above; re-check.
    const stillNew = numbersIn(after).filter((n) => !cvNumbers.has(n));
    const blanks = after.split(NUMBER_BLANK).length - 1;
    if (stillNew.length > 0 || blanks > 1) {
      discarded++;
      continue;
    }

    // 4. JD skills this line adds that the CV doesn't show yet.
    const added = keywords.filter((k) => hasKeyword(after, k) && !hasKeyword(before, k));
    const needsSkills = added.filter((k) => !hasKeyword(cvText, k)).map((k) => k.term);

    usedBlocks.add(hit.block.id);
    changes.push({
      id: `c${changes.length + 1}`,
      blockId: hit.block.id,
      section: hit.section.heading ?? "Top of CV",
      kind: normalize(r.kind).slice(0, 24) || "Sharper wording",
      before,
      after,
      reason: normalize(r.reason).slice(0, 220) || "Clearer wording for this job.",
      keywords: added.map((k) => k.term).slice(0, 5),
      needsNumber: blanks === 1 ? normalize(r.question ?? "").slice(0, 120) || DEFAULT_NUMBER_QUESTION : null,
      needsSkills,
    });
    if (changes.length >= MAX_CHANGES) break;
  }
  return { changes, discarded };
}

/* ───────────── choices, final resume and scores ───────────── */

export function validAnswer(v: string | undefined) {
  const t = (v ?? "").trim();
  return t.length > 0 && t.length <= 24 && /\d/.test(t);
}

/** Why a change can't be accepted yet (null = it can). */
export function blockedReason(c: Change, choices: Choices): string | null {
  const refused = c.needsSkills.filter((s) => choices.skills[s] === "dont");
  if (refused.length) return `Left out: you said you don't have ${refused.join(", ")}.`;
  const unconfirmed = c.needsSkills.filter((s) => choices.skills[s] !== "have");
  if (unconfirmed.length) return `Uses ${unconfirmed.join(", ")}. Confirm you have it under "Skills the job asks for" first.`;
  if (c.needsNumber && !validAnswer(choices.answers[c.id])) return "Add the number first.";
  return null;
}

/** The accepted changes that are still allowed (e.g. not cancelled by an "I don't"). */
export function effectiveAccepted(changes: Change[], choices: Choices) {
  const ids = new Set(choices.accepted);
  return changes.filter((c) => ids.has(c.id) && blockedReason(c, choices) === null);
}

export function filledAfter(c: Change, choices: Choices) {
  if (!c.needsNumber) return c.after;
  let answer = (choices.answers[c.id] ?? "").trim();
  if (answer.endsWith("%") && c.after.includes(`${NUMBER_BLANK}%`)) answer = answer.slice(0, -1).trim();
  return c.after.replace(NUMBER_BLANK, answer || "___");
}

/** The final resume: CV wording, with accepted changes swapped in and confirmed skills added. */
export function buildFinal(sections: Section[], changes: Change[], choices: Choices, missing: MissingSkill[]): Section[] {
  const accepted = effectiveAccepted(changes, choices);
  const out: Section[] = sections.map((s) => ({
    heading: s.heading,
    blocks: s.blocks.map((b) => {
      const c = accepted.find((x) => x.blockId === b.id);
      if (!c) return { ...b };
      const i = key(b.text).indexOf(key(c.before));
      const text = i < 0 ? b.text : `${b.text.slice(0, i)}${filledAfter(c, choices)}${b.text.slice(i + c.before.length)}`;
      return { ...b, text: normalize(text) };
    }),
  }));
  const confirmed = missing.filter((m) => choices.skills[m.skill] === "have").map((m) => m.skill);
  if (confirmed.length) {
    const skills = out.find((s) => s.heading && /skill/i.test(s.heading));
    const block: Block = { id: "skills-added", text: confirmed.join(", "), bullet: false };
    if (skills) skills.blocks.push(block);
    else out.push({ heading: "Skills", blocks: [block] });
  }
  return out;
}

function coverage(text: string, keywords: Keyword[]) {
  const weight = (k: Keyword) => (k.importance === "must" ? 2 : 1);
  const total = keywords.reduce((a, k) => a + weight(k), 0);
  const foundList = keywords.filter((k) => hasKeyword(text, k));
  const found = foundList.reduce((a, k) => a + weight(k), 0);
  return { pct: total ? Math.round((100 * found) / total) : 0, count: foundList.length };
}

function structure(sections: Section[], text: string) {
  const heads = sections.map((s) => s.heading ?? "").join(" | ");
  let score = 0;
  if (/experience|employment|internship|work/i.test(heads)) score += 25;
  if (/education|academic/i.test(heads)) score += 25;
  if (/skill|tools/i.test(heads)) score += 25;
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text) || /\+?\d[\d\s-]{8,}\d/.test(text)) score += 25;
  return score;
}

/** Share of real bullet lines that show a number (results, scale) → 1–10. */
export function impactScore(sections: Section[]) {
  const lines = sections.filter((s) => s.heading !== null && !/skill|education|language|interest|hobb|certif|contact/i.test(s.heading)).flatMap((s) => s.blocks).filter((b) => b.text.length >= 40);
  if (lines.length === 0) return 1;
  const withNumbers = lines.filter((b) => /\d/.test(b.text.replace(/\b(19|20)\d{2}\b/g, ""))).length;
  return Math.max(1, Math.min(10, Math.round(2 + (8 * withNumbers) / lines.length)));
}

function ats(sections: Section[], keywords: Keyword[]) {
  const text = sectionsToText(sections);
  return Math.max(0, Math.min(100, Math.round(0.7 * coverage(text, keywords).pct + 0.3 * structure(sections, text))));
}

export function computeScores(sections: Section[], keywords: Keyword[], changes: Change[], choices: Choices, missing: MissingSkill[]): Scores {
  const final = buildFinal(sections, changes, choices, missing);
  const beforeText = sectionsToText(sections);
  const afterText = sectionsToText(final);
  const after = coverage(afterText, keywords);
  return {
    atsBefore: ats(sections, keywords),
    atsAfter: ats(final, keywords),
    keywordsBefore: coverage(beforeText, keywords).pct,
    keywordsAfter: after.pct,
    keywordsFoundAfter: after.count,
    keywordsTotal: keywords.length,
    impactBefore: impactScore(sections),
    impactAfter: impactScore(final),
  };
}

/** Reads choices saved in the database (jsonb) defensively. */
export function readChoices(row: { accepted: unknown; rejected: unknown; answers: unknown; skill_choices: unknown }): Choices {
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const record = <T extends string>(v: unknown, ok: (x: unknown) => x is T) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? (Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => ok(x))) as Record<string, T>)
      : {};
  return {
    accepted: strings(row.accepted),
    rejected: strings(row.rejected),
    answers: record(row.answers, (x): x is string => typeof x === "string"),
    skills: record(row.skill_choices, (x): x is SkillChoice => x === "have" || x === "dont"),
  };
}
