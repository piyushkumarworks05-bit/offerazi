import { expect, test } from "@playwright/test";
import { CV_LINES, deleteTestAccount, fillStart, watchConsole } from "./helpers";

// Optional smoke test against the real AI model. Costs a few cents. Run with:
//   $env:REAL_AI='1'; npm run test:e2e -- real-ai
test.skip(process.env.REAL_AI !== "1", "Set REAL_AI=1 to run against the real model");

watchConsole(test);

const email = `e2e.realai.${Date.now()}@example.com`;
const password = "Rehearse-2026!";

test.afterAll(async () => {
  await deleteTestAccount(email, password);
});

test("real model tailors a résumé without inventing anything", async ({ page }) => {
  await fillStart(page);
  await page.getByRole("button", { name: /Start the shoot/i }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("Item 01 · Full name").fill("Asha Test");
  await page.getByLabel("Item 02 · Email").fill(email);
  await page.getByLabel("Item 03 · Password").fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Claim ticket/i }).click();
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  await page.getByLabel("Role title").fill("Product Analyst");
  await page.getByLabel("Company name").fill("Paisa Labs");
  await page.getByRole("button", { name: /the cast/i }).click();
  await page.getByRole("checkbox", { name: /Not scheduled yet/i }).check();
  await page.getByRole("button", { name: /Build my prep/i }).click();

  await expect(page.getByTestId("task-resume")).toHaveAttribute("data-state", "done", { timeout: 240_000 });
  await page.getByRole("button", { name: /Go to my prep/i }).click();
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  await page.goto(page.url().replace(/\/overview$/, "/resume"));

  const cards = page.getByTestId("change-card");
  expect(await cards.count()).toBeGreaterThanOrEqual(3);
  // Every "before" line must be a real line from the CV.
  const cv = CV_LINES.map((l) => l.text);
  for (const card of await cards.all()) {
    const before = (await card.locator("p.line-through").innerText()).trim();
    expect(cv.some((l) => l.includes(before) || before.includes(l)), `"${before}" is not in the CV`).toBe(true);
  }
  console.log(`Real AI: ${await cards.count()} changes, ATS ${await page.getByTestId("stat-ats").innerText()}`);
});
