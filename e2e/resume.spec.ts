import { expect, test, type Page } from "@playwright/test";
import { blankPdf, cvDocx, cvPdf, deleteTestAccount, fillStart, logIn, VALID_JD, watchConsole } from "./helpers";

// These tests use the fake AI (LLM_MOCK=1, set in playwright.config.ts). It returns three honest
// suggestions plus one invented line, so we can check the no-invention guards.
test.skip(process.env.REAL_AI === "1", "Runs with the fake AI only");

watchConsole(test);
test.describe.configure({ mode: "serial" });

const stamp = Date.now();
const password = "Rehearse-2026!";
const main = `e2e.resume.${stamp}@example.com`;
const rough = `e2e.rough.${stamp}@example.com`;
let jobUrl = "";

test.afterAll(async () => {
  await deleteTestAccount(main, password);
  await deleteTestAccount(rough, password);
});

async function signUp(page: Page, email: string) {
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("Name", { exact: true }).fill("Asha Test");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /^Create account/ }).click();
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  await page.getByLabel("Role title").fill("Product Analyst");
  await page.getByLabel("Company name").fill("Paisa Labs");
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("checkbox", { name: /Not scheduled yet/i }).check();
  await page.getByRole("button", { name: /Build my prep/i }).click();
}

test("onboarding reads the CV and tailors the resume for real", async ({ page }) => {
  await fillStart(page, { file: await cvDocx() });
  await signUp(page, main);
  await expect(page.getByTestId("task-cv")).toHaveAttribute("data-state", "done", { timeout: 30_000 });
  await expect(page.getByTestId("task-resume")).toHaveAttribute("data-state", "done", { timeout: 60_000 });
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  jobUrl = page.url().replace(/\/overview$/, "");

  // Real numbers on the overview, not samples.
  await expect(page.getByTestId("overview-card-fact_check")).toHaveText(/\d+/);
  await expect(page.getByTestId("overview-card-warning")).toHaveText(/\d+/);
});

test("resume: guards, number question, skill check, live scores, saved choices", async ({ page }) => {
  await logIn(page, main, password, `${jobUrl.replace(/^https?:\/\/[^/]+/, "")}/resume`);
  await expect(page).toHaveURL(/\/resume$/);

  const cards = page.getByTestId("change-card");
  await expect(cards).toHaveCount(3);
  // The invented "team of 10 analysts at a large bank" line never shows up.
  await expect(page.getByText(/large bank/i)).toHaveCount(0);
  await expect(page.getByTestId("audit-slip")).toContainText(/Suggestions dropped \(not in your CV\)\s*1/i);
  // Kubernetes is not in the job description, so it isn't asked about.
  await expect(page.getByTestId("skill-card").filter({ hasText: /kubernetes/i })).toHaveCount(0);

  const atsStart = await page.getByTestId("stat-ats").innerText();
  const [atsBefore] = atsStart.match(/\d+/g)!.map(Number);

  // Card 2 has a new number: Accept is blocked until the user gives the real one.
  const numberCard = cards.nth(1);
  await expect(numberCard).toContainText("cutting report time by your number%");
  await expect(numberCard.getByRole("button", { name: "Accept" })).toBeDisabled();
  await numberCard.getByLabel("Your number").fill("abc");
  await numberCard.getByRole("button", { name: "Add number" }).click();
  await expect(numberCard.getByText(/Add a number, like 15%/)).toBeVisible();
  await expect(numberCard.getByRole("button", { name: "Accept" })).toBeDisabled();
  await numberCard.getByLabel("Your number").fill("15");
  await numberCard.getByRole("button", { name: "Add number" }).click();
  await expect(numberCard.getByRole("button", { name: "Number added" })).toBeVisible();
  await expect(numberCard).toContainText("15%");
  await expect(numberCard.getByRole("button", { name: "Accept" })).toBeEnabled();

  // Card 3 adds SQL, which the CV doesn't show: blocked until "I have this".
  const sqlCard = cards.nth(2);
  await expect(sqlCard.getByRole("button", { name: "Accept" })).toBeDisabled();
  await expect(sqlCard).toContainText(/Confirm you have it/i);

  await page.getByRole("button", { name: "Accept all" }).click();
  await expect(page.getByTestId("accepted-count")).toHaveText(/2 of 3 accepted/i);

  await page.getByRole("group", { name: "Do you have SQL?" }).getByRole("button", { name: "I have this" }).click();
  await expect(sqlCard.getByRole("button", { name: "Accept" })).toBeEnabled();
  await sqlCard.getByRole("button", { name: "Accept" }).click();
  await expect(page.getByTestId("accepted-count")).toHaveText(/3 of 3 accepted/i);

  // The stat reads "before → after/100".
  const atsAfter = Number((await page.getByTestId("stat-ats").innerText()).match(/→\s*(\d+)/)![1]);
  expect(atsAfter).toBeGreaterThan(atsBefore);
  const preview = page.getByTestId("resume-preview");
  await expect(preview).toContainText("cutting report time by 15%");
  await expect(preview).toContainText("using SQL");
  await expect(page.getByText("All changes saved")).toBeVisible({ timeout: 10_000 });

  // Saying no to a skill takes it off any line that needs it.
  await page.reload();
  await expect(page.getByTestId("accepted-count")).toHaveText(/3 of 3 accepted/i);
  await expect(page.getByTestId("resume-preview")).toContainText("cutting report time by 15%");
  await page.getByRole("group", { name: "Do you have SQL?" }).getByRole("button", { name: "I don't" }).click();
  await expect(page.getByTestId("accepted-count")).toHaveText(/2 of 3 accepted/i);
  await expect(cards.nth(2)).toContainText(/you said you don.t have SQL/i);
  await page.getByRole("group", { name: "Do you have SQL?" }).getByRole("button", { name: "I have this" }).click();
  await expect(page.getByTestId("accepted-count")).toHaveText(/3 of 3 accepted/i);
  await expect(page.getByText("All changes saved")).toBeVisible({ timeout: 10_000 });

  // Overview now shows the improved ATS score.
  await page.goto(`${jobUrl}/overview`);
  await expect(page.getByTestId("overview-card-fact_check")).toHaveText(String(atsAfter));
});

test("resume downloads as PDF and DOCX", async ({ page }) => {
  await logIn(page, main, password);
  await expect(page).toHaveURL(/\/overview$/);
  for (const [format, magic] of [
    ["pdf", "%PDF"],
    ["docx", "PK"],
  ] as const) {
    const res = await page.request.get(`${jobUrl}/resume-export/${format}`);
    expect(res.status(), format).toBe(200);
    expect(res.headers()["content-disposition"]).toMatch(new RegExp(`attachment; filename="Resume-.+\\.${format}"`));
    const body = await res.body();
    expect(body.subarray(0, magic.length).toString("latin1")).toBe(magic);
    expect(body.length).toBeGreaterThan(1000);
  }
  // The real buttons start a download too.
  await page.goto(`${jobUrl}/resume`);
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download PDF/i }).click();
  expect((await download).suggestedFilename()).toMatch(/^Resume-.+\.pdf$/);
});

test("unreadable CV → Replace CV; AI hiccup → Try again", async ({ page }) => {
  await fillStart(page, { file: await blankPdf(), jd: `${VALID_JD} MOCK_FAIL_ONCE` });
  await signUp(page, rough);

  const cvRow = page.getByTestId("task-cv");
  await expect(cvRow).toHaveAttribute("data-state", "failed", { timeout: 30_000 });
  await expect(cvRow.getByRole("alert")).toContainText(/couldn.t find any text/i);
  await cvRow.getByLabel("Replace CV (PDF or DOCX, up to 5 MB)").setInputFiles(await cvPdf());
  await expect(cvRow).toHaveAttribute("data-state", "done", { timeout: 30_000 });

  const resumeRow = page.getByTestId("task-resume");
  await expect(resumeRow).toHaveAttribute("data-state", "failed", { timeout: 60_000 });
  await expect(resumeRow.getByRole("alert")).toContainText(/stuck in traffic/i);
  await resumeRow.getByRole("button", { name: "Try again" }).click();
  await expect(resumeRow).toHaveAttribute("data-state", "done", { timeout: 60_000 });

  // The same hiccup hits the company brief and the questions; each recovers with Try again.
  for (const key of ["company", "questions"]) {
    const row = page.getByTestId(`task-${key}`);
    await expect(row).toHaveAttribute("data-state", "failed", { timeout: 60_000 });
    await expect(row.getByRole("alert")).toContainText(/stuck in traffic/i);
    await row.getByRole("button", { name: /Try again/i }).click();
    await expect(row).toHaveAttribute("data-state", "done", { timeout: 60_000 });
  }

  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  await page.goto(page.url().replace(/\/overview$/, "/resume"));
  await expect(page.getByTestId("change-card")).toHaveCount(3);
});
