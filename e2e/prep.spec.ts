import { expect, test, type Page } from "@playwright/test";
import { cvPdf, deleteTestAccount, fillStart, logIn, watchConsole } from "./helpers";

// Milestone 3 with the fake AI and the pretend website (LLM_MOCK=1). The fake brief includes
// invented facts ("300 offices", "Rahul Mehta", "$40M Series C", "Khata Giant") that the guard must drop.
test.skip(process.env.REAL_AI === "1", "Runs with the fake AI only");

watchConsole(test);
test.describe.configure({ mode: "serial" });

const stamp = Date.now();
const password = "Rehearse-2026!";
const main = `e2e.prep.${stamp}@example.com`;
const board = `e2e.board.${stamp}@example.com`;
let jobPath = "";

test.afterAll(async () => {
  await deleteTestAccount(main, password);
  await deleteTestAccount(board, password);
});

async function signUpAndBuild(page: Page, email: string, url: string) {
  await fillStart(page, { url, file: await cvPdf() });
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

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

test("onboarding runs all four scenes for real", async ({ page }) => {
  await signUpAndBuild(page, main, "careers.paisalabs.in/jobs/analyst");
  for (const key of ["cv", "resume", "company", "questions"]) {
    await expect(page.getByTestId(`task-${key}`)).toHaveAttribute("data-state", "done", { timeout: 60_000 });
  }
  await expect(page.getByText("PREVIEW")).toHaveCount(0);
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  jobPath = new URL(page.url()).pathname.replace(/\/overview$/, "");
  await expect(page.getByTestId("questions-card")).toContainText(/40 likely questions/);
});

test("company brief: cited facts only, invented ones dropped, quiz works", async ({ page }) => {
  await logIn(page, main, password, `${jobPath}/company`);
  await expect(page).toHaveURL(/\/company$/);
  await expect(page.getByTestId("topbar-title")).toHaveText(/Company/i);

  const cited = page.getByTestId("cited-count");
  await expect(cited).toHaveText(/\d+ cited facts/);
  expect(Number((await cited.textContent())?.match(/\d+/)?.[0])).toBeGreaterThan(0);
  for (const invented of [/300 offices/i, /Rahul Mehta/i, /\$40M/i, /Khata Giant/i]) {
    await expect(page.getByText(invented)).toHaveCount(0);
  }
  await expect(page.getByText(/20,000 merchants/).first()).toBeVisible();
  // Sources open the company's own pages.
  await expect(page.locator('a[href^="https://paisalabs.in"]').first()).toBeVisible();

  const quiz = page.getByTestId("pop-quiz");
  await quiz.getByRole("button", { name: /Take The Pop Quiz/i }).click();
  for (let i = 0; i < 6; i++) {
    const next = quiz.getByRole("button", { name: /Next question|See my score/ });
    if (!(await quiz.getByRole("group", { name: "Choices" }).isVisible())) break;
    await quiz.getByRole("group", { name: "Choices" }).getByRole("button").first().click();
    await next.click();
  }
  await expect(quiz).toContainText(/You got \d of \d/);
  await expect(quiz.getByRole("button", { name: /Retake The Pop Quiz/i })).toBeVisible();
});

test("questions: 40 honest questions, feedback, weak-spot loop, hint, model answer", async ({ page }) => {
  await logIn(page, main, password, `${jobPath}/questions`);
  await expect(page).toHaveURL(/\/questions$/);
  await expect(page.getByRole("button", { name: "All 40" })).toBeVisible();
  await expect(page.getByTestId("question-sources")).toContainText("10 from your CV");
  await expect(page.getByText(/Reported|Similar Co/)).toHaveCount(0);

  const draft = page.locator("#draft");
  const go = page.getByRole("button", { name: /^Get feedback/ });

  // Too short: a kind nudge, nothing saved.
  await draft.fill("Too short.");
  await go.click();
  await expect(page.getByRole("alert").filter({ hasText: /at least 20 words/i })).toBeVisible();

  // A thin answer scores low and lands on the weak-spot list.
  await draft.fill(words(30));
  await go.click();
  await expect(page.getByTestId("critic-score")).toHaveText(/^4/, { timeout: 30_000 });
  await expect(page.getByTestId("weak-sticker")).toBeVisible();
  await expect(page.getByTestId("studio-badge")).toContainText(/Weak spot · 1 attempt/i);
  await expect(page.getByRole("button", { name: /Model answer/ })).toBeDisabled();

  // Hint: one per question.
  await page.getByRole("button", { name: /Hint \(1 left\)/ }).click();
  await expect(page.getByTestId("hint")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: /Hint used/ })).toBeDisabled();

  // The overview sends you straight back to the weak spot.
  await page.goto(`${jobPath}/overview`);
  const card = page.getByTestId("questions-card");
  await expect(card).toContainText(/1 weak spot to redo/);
  await card.click();
  await expect(page).toHaveURL(/\/questions\?q=/);
  await expect(page.getByTestId("weak-sticker")).toBeVisible();

  // A full answer passes, clears the weak spot and unlocks the model answer.
  await page.locator("#draft").fill(words(80));
  await page.getByRole("button", { name: /^Get feedback/ }).click();
  await expect(page.getByTestId("critic-score")).toHaveText(/^7\.5/, { timeout: 30_000 });
  await expect(page.getByTestId("weak-sticker")).toHaveCount(0);
  await page.getByRole("button", { name: /^Model answer$/ }).click();
  await expect(page.getByTestId("model-answer")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("practise-count")).toContainText(/1 of 10 practised/);
});

test("a job-board link gets a kind error and a way to fix the website", async ({ page }) => {
  await signUpAndBuild(page, board, "naukri.com/job-listings/product-analyst-123");
  await expect(page.getByTestId("task-company")).toHaveAttribute("data-state", "failed", { timeout: 60_000 });
  await expect(page.getByRole("alert").filter({ hasText: /job site \(naukri\.com\)/i })).toBeVisible();
  await page.getByRole("button", { name: /Skip this step/i }).click();
  await expect(page.getByTestId("task-company")).toHaveAttribute("data-state", "skipped");
  await expect(page.getByTestId("task-questions")).toHaveAttribute("data-state", "done", { timeout: 60_000 });
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });

  await page.goto(new URL(page.url()).pathname.replace(/\/overview$/, "/company"));
  const panel = page.getByTestId("brief-panel");
  await expect(panel).toContainText(/job site/i);
  const site = page.getByLabel("Paisa Labs's website");
  await site.fill("not a site");
  await site.blur();
  await expect(page.getByText(/doesn.t look like a website address/i)).toBeVisible();
  await site.fill("unreachable-shop.in");
  await page.getByRole("button", { name: /Save and read it/i }).click();
  await expect(panel).toContainText(/couldn.t open unreachable-shop\.in/i, { timeout: 30_000 });
  await site.fill("paisalabs.in");
  await page.getByRole("button", { name: /Save and read it/i }).click();
  await expect(page.getByTestId("cited-count")).toHaveText(/\d+ cited facts/, { timeout: 60_000 });
});
