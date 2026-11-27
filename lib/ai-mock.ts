import "server-only";

/**
 * TEST MODE ONLY (LLM_MOCK=1, set by the Playwright config). A predictable stand-in for the AI so the
 * automated tests never call the real provider. It deliberately includes bad suggestions (an invented
 * line, an invented number, a new skill) so the tests can prove the no-invention guards work.
 * If the job description contains MOCK_FAIL_ONCE, the first request fails, to test "Try again".
 */

type Store = { failures: Map<string, number> };
const store: Store = ((globalThis as unknown as { __offeraziMock?: Store }).__offeraziMock ??= { failures: new Map() });

function between(text: string, open: string, close: string) {
  const a = text.indexOf(open);
  const b = text.indexOf(close, a + open.length);
  return a >= 0 && b > a ? text.slice(a + open.length, b) : "";
}

export async function mockAi(task: string, user: string): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 300));
  const jd = between(user, "<<JD>>", "<</JD>>");
  const cv = between(user, "<<CV>>", "<</CV>>");

  if (jd.includes("MOCK_FAIL_ONCE")) {
    // Fail both attempts of the first request (aiJson retries once), then work.
    const id = `${task}:${jd.length}:${cv.length}`;
    const n = store.failures.get(id) ?? 0;
    if (n < 2) {
      store.failures.set(id, n + 1);
      throw new Error("Mock AI: simulated outage");
    }
  }

  if (task === "company_brief") return mockBrief();
  if (task === "questions") return mockQuestions(user);
  if (task === "practice_feedback") return mockFeedback(user);
  if (task === "hint") return { hint: "Start with the situation in one line, then say what YOU did and the result with a number." };
  if (task === "model_answer") {
    return { answer: "At my last role I noticed our weekly report took two days. I rebuilt it in SQL, checked it with the team, and it now runs in an hour. The lesson: fix the slow thing everyone has accepted." };
  }
  if (task === "interview_turn") return mockTurn(user);
  if (task === "scorecard") return mockScorecard(user);
  if (task !== "tailor_resume") throw new Error(`Mock AI has no answer for ${task}`);

  const lines = [...cv.matchAll(/^(b\d+): (.+)$/gm)].map((m) => ({ id: m[1], text: m[2] })).filter((l) => l.text.length >= 30);
  const [a, b, c] = lines;
  const changes = [];
  if (a) changes.push({ block: a.id, before: a.text, after: `${a.text.replace(/\.$/, "")}, shared with the whole team every week.`, reason: "Shows who used your work.", kind: "Impact", question: null });
  if (b) changes.push({ block: b.id, before: b.text, after: `${b.text.replace(/\.$/, "")}, cutting report time by 40%.`, reason: "A result makes this line land.", kind: "Impact", question: "By how much did report time drop? Add the number." });
  if (c) changes.push({ block: c.id, before: c.text, after: `${c.text.replace(/\.$/, "")} using SQL.`, reason: "Adds the JD's top skill to work you did.", kind: "JD keywords", question: null });
  // Invented line: not in the CV, so the guard must discard it.
  changes.push({ block: "b999", before: "Managed a team of 10 analysts at a large bank.", after: "Led a team of 10 analysts at a large bank.", reason: "Invented.", kind: "Impact", question: null });

  return {
    keywords: [
      { term: "SQL", aliases: [], importance: "must", why: "Written every day in this role." },
      { term: "A/B tests", aliases: ["A/B testing", "experiments"], importance: "must", why: "You'll design and read experiments." },
      { term: "dashboards", aliases: ["dashboard"], importance: "must", why: "Built for leadership." },
      { term: "product managers", aliases: [], importance: "nice", why: "Your day-to-day partners." },
      { term: "engineers", aliases: [], importance: "nice", why: "You'll work closely with them." },
      { term: "analytics", aliases: [], importance: "nice", why: "Two years preferred." },
      { term: "Kubernetes", aliases: [], importance: "must", why: "Not in the JD, so the code must drop it." },
    ],
    changes,
    seniority_fit: 7,
  };
}

/** Matches the pretend website in lib/site.ts. Includes invented items the guard must drop. */
function mockBrief() {
  return {
    plot: {
      facts: [
        { text: "Builds simple money tools for small shops in India.", source: "P1" },
        { text: "Runs 300 offices worldwide.", source: "P1" }, // invented number: dropped
      ],
      metric: { label: "Merchants", value: "20,000", source: "P1" },
      missing: null,
    },
    cast: {
      people: [
        { name: "Asha Rao", title: "CEO and co-founder", source: "P2" },
        { name: "Vikram Shetty", title: "CTO and co-founder", source: "P2" },
        { name: "Rahul Mehta", title: "VP Sales", source: "P2" }, // not on the page: dropped
      ],
      facts: [{ text: "Founded in 2021 in Bengaluru.", source: "P2" }],
      missing: "Team size isn't on their website.",
    },
    box_office: {
      facts: [
        { text: "Raised a seed round led by Example Ventures in 2023.", source: "P2" },
        { text: "Raised a $40M Series C.", source: "P2" }, // invented: dropped
      ],
      missing: null,
    },
    breaking: { items: [{ date: "Mar 2026", text: "Launched Ledger Lite, a free bookkeeping app for kirana stores.", source: "P4" }], missing: null },
    rivals: { names: ["Khata Giant"], edge: null, missing: null }, // rival not named on the site: dropped
    off_camera: {
      facts: [
        { text: "Small teams of five that write things down and ship every week.", source: "P3" },
        { text: "Values: be honest, be curious, keep it simple.", source: "P3" },
      ],
      missing: null,
    },
    talking_points: [
      { title: "Small-shop empathy", text: "Link your work with small business users to their 20,000 merchants." },
      { title: "Weekly shipping", text: "Your weekly reporting habit fits a team that ships every week." },
      { title: "Keep it simple", text: "Show how you made a complex dashboard simple for leadership." },
    ],
    questions_to_ask: [
      "What has Ledger Lite taught you about how kirana owners keep books?",
      "How do the teams of five decide what to ship each week?",
      "Which merchant metric matters most to the team right now?",
      "What would success look like in this role after 90 days?",
      "How does the team write things down: docs, tickets or something else?",
    ],
    quiz: [
      { q: "Who is the CEO?", options: ["Asha Rao", "Vikram Shetty", "Example Ventures", "Ledger Lite"], answer: 0, explain: "About page: Asha Rao (CEO)." },
      { q: "When was the company founded?", options: ["2019", "2021", "2023", "2026"], answer: 1, explain: "Founded in 2021 in Bengaluru." },
      { q: "Who led the seed round?", options: ["Example Ventures", "Asha Rao", "Kirana Fund", "No one"], answer: 0, explain: "Seed led by Example Ventures in 2023." },
      { q: "What did they launch in March 2026?", options: ["A loan app", "Ledger Lite", "A card", "A POS machine"], answer: 1, explain: "Ledger Lite, free bookkeeping." },
      { q: "How big are their teams?", options: ["Two", "Five", "Ten", "Fifty"], answer: 1, explain: "Small teams of five." },
    ],
  };
}

function mockQuestions(user: string) {
  const role = user.match(/^Role: (.+)$/m)?.[1] ?? "this role";
  const make = (category: string, n: number, text: (i: number) => string) =>
    Array.from({ length: n }, (_, i) => ({ category, text: text(i + 1), why_they_ask: `They want to see how you think about ${category} topic ${i + 1}.` }));
  return {
    questions: [
      ...make("role", 12, (i) => `Role question ${i}: how would you approach a key part of the ${role} job?`),
      ...make("resume", 10, (i) => `CV question ${i}: walk me through one line on your CV and what you did.`),
      ...make("behavioural", 10, (i) => `Behavioural question ${i}: tell me about a time you handled a hard situation.`),
      ...make("company", 8, (i) => `Company question ${i}: what do you know about how this company works?`),
      { category: "role", text: "Role question 1: how would you approach a key part of the " + role + " job?", why_they_ask: "Duplicate: must be removed." },
    ],
  };
}

/** Short answers score low (weak spot); answers of 60+ words score well. */
function mockFeedback(user: string) {
  const answer = between(user, "<<ANSWER>>", "<</ANSWER>>").trim();
  const n = answer ? answer.split(/\s+/).length : 0;
  const good = n >= 60;
  return {
    scores: { structure: good ? 8 : 4, specificity: good ? 7 : 3, relevance: good ? 8 : 5, confidence: good ? 7 : 4 },
    overall: good ? 7.5 : 4,
    verdict: good ? "Solid take. Clear story with a result." : "Too short. We need the situation, your action and the result.",
    strengths: good ? ["Clear structure", "Ends on a result"] : ["You answered the question"],
    fixes: good ? ["Add one number to the result."] : ["Use STAR: situation, task, action, result.", "Add a real number from your work.", "Aim for 150 to 200 words."],
  };
}

/** Short answers get one follow-up; otherwise Naisha moves to the next stage's question. */
function mockTurn(user: string) {
  const lines = between(user, "<<T>>", "<</T>>").trim().split(/\r?\n/);
  const last = lines[lines.length - 1] ?? "";
  const answer = last.replace(/^\[\d+s\] Candidate: /, "");
  const next = user.match(/Its opening question: "(.+)"/)?.[1] ?? "Tell me more about that.";
  const mustMove = user.includes("you MUST move on now");
  const words = answer.split(/\s+/).filter(Boolean).length;
  if (!mustMove && words < 25 && !/\d/.test(answer)) return { say: "By how much? Give me the number.", move_on: false };
  return { say: next, move_on: true };
}

/** Scores from the transcript itself so the tests can check quotes, numbers and the overall maths. */
function mockScorecard(user: string) {
  const answers = between(user, "<<T>>", "<</T>>")
    .split(/\r?\n/)
    .filter((l) => l.includes("] Candidate: "))
    .map((l) => l.replace(/^\[\d+s\] Candidate: /, ""));
  const first = answers[0] ?? "";
  const quote = first.split(/\s+/).slice(0, 8).join(" ");
  const keys = ["content", "structure", "clarity", "delivery", "confidence", "resume_ownership", "company_knowledge"];
  const scores = [7, 6, 8, 6, 7, 5, 6]; // average 6.4 → SEMI-HIT
  return {
    dimensions: keys.map((key, i) => ({ key, score: scores[i], quote: i === 0 ? quote : i === 1 ? "this sentence was never said" : null, note: `Mock note for ${key}.` })),
    inconsistencies: [
      { said: quote, cv: "a line that is not in the CV at all", fix: "Invented: must be dropped." },
    ],
    top_fixes: [
      { title: "Lead with a number", why: "Your answers had few results.", tag: "Content", drill: ["What result are you proudest of, and what was the number?", "Tell me about a project where you measured the impact."] },
      { title: "Use STAR", why: "Stories wandered.", tag: "Structure", drill: ["Walk me through a hard problem using situation, task, action, result.", "Tell me about a time a plan failed."] },
      { title: "Own your part", why: "Too much 'we'.", tag: "Ownership", drill: ["What exactly did you own on your last project?", "Which decision on your CV was yours alone?"] },
    ],
    directors_cut: [
      { question: "", before: quote, after: `${first} My part was the analysis, and the team shipped it.`, note: "Say what you owned." },
      { question: "", before: quote, after: "I grew revenue by 900% in a week.", note: "Invented number: must be dropped." },
    ],
    archetype: "The Humble Hero",
    headline: "PROMISING, BUT TIGHTEN THE SCRIPT.",
    strongest: quote,
    weakest: "never said this either",
  };
}
