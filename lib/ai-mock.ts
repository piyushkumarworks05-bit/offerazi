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
