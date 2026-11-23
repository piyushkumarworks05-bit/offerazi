import { expect, test, type Page } from "@playwright/test";
import { deleteTestAccount, fillStart, logIn, sidewaysOverflow, watchConsole } from "./helpers";

watchConsole(test);

// One real test account for the whole journey; the last test deletes it again.
const email = `e2e.${Date.now()}@example.com`;
const password = "Rehearse-2026!";
let jobUrl = "";

test.describe.configure({ mode: "serial" });

// If a test fails before the last one runs, remove the account anyway so none pile up.
test.afterAll(async () => {
  await deleteTestAccount(email, password);
});

async function finishOnboarding(page: Page) {
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  await page.getByLabel("Role title").fill("Product Analyst");
  await page.getByLabel("Company name").fill("Paisa Labs");
  await page.getByRole("button", { name: /wrap on casting/i }).click();
  await page.getByRole("checkbox", { name: /Not scheduled yet/i }).check();
  await page.getByRole("button", { name: /Build my prep/i }).click();
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/app\/jobs\/[0-9a-f-]+\/overview$/, { timeout: 20_000 });
}

test("upload → signup → onboarding → overview", async ({ page }) => {
  await fillStart(page);
  await page.getByRole("button", { name: /Start the shoot/i }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });

  await page.getByLabel("ITEM 01 Name").fill("Asha Test");
  await page.getByLabel("ITEM 02 Email").fill(email);
  await page.getByLabel("ITEM 03 Password").fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Claim ticket/i }).click();

  await finishOnboarding(page);
  jobUrl = page.url().replace(/\/overview$/, "");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Asha/i);
  await expect(page.getByTestId("topbar-title")).toHaveText(/Overview/i);
  await expect(page.getByTestId("overview-readiness")).toHaveText("0%");
});

test("prep steps: mark done updates readiness; scorecard is locked", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);

  await page.goto(`${jobUrl}/resume`);
  await expect(page.getByTestId("topbar-title")).toHaveText(/Résumé/i);
  await page.getByRole("button", { name: /^Accept Stub$/ }).first().click();
  await expect(page.getByTestId("accepted-count")).toHaveText(/1 of 3 accepted/i);
  await page.getByRole("button", { name: /Looks good/i }).click();
  await expect(page.getByText("Résumé done")).toBeVisible();

  await page.goto(`${jobUrl}/overview`);
  await expect(page.getByTestId("overview-readiness")).toHaveText("20%");

  await page.goto(`${jobUrl}/scorecard`);
  await expect(page.getByTestId("scorecard-locked")).toBeVisible();
  await page.getByRole("link", { name: /Start a mock round/i }).click();
  await expect(page).toHaveURL(/\/interview$/);
});

test("finishing a mock round unlocks the scorecard", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  await page.goto(`${jobUrl}/room?round=1`);
  await expect(page.getByTestId("room-caption")).toContainText(/Naisha/);
  await page.getByRole("button", { name: /End round/i }).click();
  await page.getByRole("button", { name: /see scorecard/i }).click();
  await expect(page).toHaveURL(/\/scorecard$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /tighten the script/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Next: Round 2/i })).toBeVisible();

  await page.goto(`${jobUrl}/overview`);
  await expect(page.getByTestId("overview-readiness")).toHaveText("40%");
});

test("log out, then log in with ?next= returns to that page", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.goto(`${jobUrl}/company`);
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel("REGISTERED WORK EMAIL").fill(email);
  await page.getByLabel("SECURITY SCRIPT (PASSWORD)", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: /Enter prep rehearsal/i }).click();
  await expect(page.getByText(/Email or password doesn.t match/i)).toBeVisible();
  await page.getByLabel("SECURITY SCRIPT (PASSWORD)", { exact: true }).fill(password);
  await page.getByRole("button", { name: /Enter prep rehearsal/i }).click();
  await expect(page).toHaveURL(/\/company$/);
});

test("signing up again with the same email offers to log in", async ({ page }) => {
  await fillStart(page);
  await page.getByRole("button", { name: /Start the shoot/i }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("ITEM 01 Name").fill("Asha Again");
  await page.getByLabel("ITEM 02 Email").fill(email);
  await page.getByLabel("ITEM 03 Password").fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Claim ticket/i }).click();
  await expect(page.getByText(/That email already has an account/i)).toBeVisible({ timeout: 15_000 });
});

test("390px: sidebar becomes a slide-out menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  const nav = page.getByRole("navigation", { name: "Jobs and prep steps" });
  await expect(nav).not.toBeInViewport();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(nav).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(nav).not.toBeInViewport();
  for (const step of ["overview", "resume", "company", "questions", "interview", "scorecard"]) {
    await page.goto(`${jobUrl}/${step}`);
    const offenders = await sidewaysOverflow(page);
    expect(offenders, `${step} overflows at 390px`).toEqual([]);
  }
});

test("settings: save details, then delete the account", async ({ page }) => {
  await logIn(page, email, password, "/app/settings");
  await expect(page).toHaveURL(/\/app\/settings$/);
  await expect(page.getByTestId("topbar-title")).toHaveText(/Settings/i);

  const phone = page.getByLabel(/Mobile number/);
  await phone.fill("12345");
  await phone.blur();
  await expect(page.getByText(/10-digit Indian mobile/)).toBeVisible();
  await phone.fill("9876543210");
  await page.getByLabel("Full name").fill("Asha Renamed");
  await page.getByRole("button", { name: /Save details/i }).click();
  await expect(page.getByText("Details saved.")).toBeVisible();

  const del = page.getByRole("button", { name: /Delete my account/i });
  await expect(del).toBeDisabled();
  await page.getByLabel("Type DELETE to confirm").fill("DELETE");
  await del.click();
  await expect(page).toHaveURL("/", { timeout: 20_000 });

  await logIn(page, email, password);
  await expect(page.getByText(/Email or password doesn.t match/i)).toBeVisible();
});
