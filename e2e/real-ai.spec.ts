import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { expect, test } from "@playwright/test";
import { CV_LINES, deleteTestAccount, fillStart, watchConsole } from "./helpers";

// Optional smoke test against the real (free) AI providers. Uses your own CV and JD if you point to them:
//   $env:REAL_CV='C:/path/to/my-cv.pdf'; $env:REAL_JD='C:/path/to/jd.txt'; $env:REAL_COMPANY='Acme'; $env:REAL_ROLE='Product Manager'
// Run with:
//   $env:REAL_AI='1'; npm run test:e2e -- real-ai
test.skip(process.env.REAL_AI !== "1", "Set REAL_AI=1 to run against the real model");

watchConsole(test);

const email = `e2e.realai.${Date.now()}@example.com`;
const password = "Rehearse-2026!";

test.afterAll(async () => {
  await deleteTestAccount(email, password);
});

const realCv = process.env.REAL_CV;
const realJd = process.env.REAL_JD;

test("real model tailors a resume without inventing anything", async ({ page }) => {
  test.setTimeout(420_000);
  await fillStart(page, {
    file: realCv
      ? { name: basename(realCv), mimeType: realCv.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document", buffer: readFileSync(realCv) }
      : undefined,
    jd: realJd ? readFileSync(realJd, "utf8") : undefined,
  });
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("Name", { exact: true }).fill("Asha Test");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /^Create account/ }).click();
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  await page.getByLabel("Role title").fill(process.env.REAL_ROLE || "Product Analyst");
  await page.getByLabel("Company name").fill(process.env.REAL_COMPANY || "Paisa Labs");
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("checkbox", { name: /Not scheduled yet/i }).check();
  await page.getByRole("button", { name: /Build my prep/i }).click();

  await expect(page.getByTestId("task-resume")).toHaveAttribute("data-state", "done", { timeout: 240_000 });
  await page.getByRole("button", { name: /Go to my prep/i }).click();
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  await page.goto(page.url().replace(/\/overview$/, "/resume"));

  const cards = page.getByTestId("change-card");
  expect(await cards.count()).toBeGreaterThanOrEqual(3);
  // Every "before" line must be a real line from the CV (checked here for the sample CV; the app's own guard checks yours).
  const cv = CV_LINES.map((l) => l.text);
  for (const card of realCv ? [] : await cards.all()) {
    const before = (await card.locator("p.line-through").innerText()).trim();
    expect(cv.some((l) => l.includes(before) || before.includes(l)), `"${before}" is not in the CV`).toBe(true);
  }
  console.log(`Real AI: ${await cards.count()} changes, ATS ${await page.getByTestId("stat-ats").innerText()}`);
});
