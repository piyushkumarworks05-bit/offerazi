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
  // The company is guessed from careers.paisalabs.in: never "Careers", never "CONFIRMED".
  await expect(page.getByLabel("Company name")).toHaveValue("Paisalabs");
  await expect(page.getByText("We read this from your job post. Check it.").first()).toBeVisible();
  await expect(page.getByText(/CONFIRMED/)).toHaveCount(0);
  await page.getByLabel("Role title").fill("Product Analyst");
  await page.getByLabel("Company name").fill("Paisa Labs");
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("checkbox", { name: /Not scheduled yet/i }).check();
  await page.getByRole("button", { name: /Build my prep/i }).click();
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/app\/jobs\/[0-9a-f-]+\/overview$/, { timeout: 20_000 });
}

test("upload → signup → onboarding → overview", async ({ page }) => {
  await fillStart(page);
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });

  await page.getByLabel("Name", { exact: true }).fill("Asha Test");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /^Create account/ }).click();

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
  await expect(page.getByTestId("topbar-title")).toHaveText(/Resume/i);
  await page.getByRole("button", { name: /^Accept$/ }).first().click();
  await expect(page.getByTestId("accepted-count")).toHaveText(/1 of 3 accepted/i);
  await page.getByRole("button", { name: /Looks good/i }).click();
  await expect(page.getByText("Resume done")).toBeVisible();

  await page.goto(`${jobUrl}/overview`);
  await expect(page.getByTestId("overview-readiness")).toHaveText("20%");

  await page.goto(`${jobUrl}/scorecard`);
  await expect(page.getByTestId("scorecard-locked")).toBeVisible();
  await page.getByRole("link", { name: /Start a mock round/i }).click();
  await expect(page).toHaveURL(/\/interview$/);
  // Voice only: the lobby checks the mic, never the camera.
  await expect(page.getByRole("button", { name: "Check mic" })).toBeVisible();
  await expect(page.getByText(/Check camera/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Join Round 1/ })).toBeVisible();
});

const ANSWER =
  "At Paisa Labs I cut weekly report time by 40 percent in 3 months by rebuilding the dashboard pipeline, which saved the team about 12 hours every week and let finance ship two new metrics.";

/** Plays a typed mock round: enter, switch to typing, answer twice, then end it and land on the scorecard. */
async function playRound(page: Page, round: 1 | 2, opts: { checkConfirm?: boolean } = {}) {
  // One join screen: pick the round, Join, and the room starts straight away.
  await page.goto(`${jobUrl}/interview?round=${round}`);
  await expect(page.getByRole("radio", { name: new RegExp(`Round ${round}`) })).toBeChecked();
  await page.getByRole("link", { name: /^Join Round/ }).click();
  // Voice call: a Mic control, and no camera control or camera preview.
  await expect(page.locator("#micBtn")).toBeVisible();
  await expect(page.getByRole("button", { name: /camera/i })).toHaveCount(0);
  await expect(page.locator("video")).toHaveCount(0);
  const typeBtn = page.getByRole("button", { name: "Type instead" });
  await expect(typeBtn.or(page.getByRole("button", { name: "Speak instead" }))).toBeVisible();
  if (await typeBtn.isVisible()) await typeBtn.click();
  await expect(page.getByRole("button", { name: "Speak instead" })).toBeVisible();

  const box = page.locator("#typed-answer");
  for (let i = 0; i < 2; i++) {
    await expect(box).toBeEnabled({ timeout: 30_000 });
    await box.fill(ANSWER);
    await page.getByRole("button", { name: "Send answer" }).click();
    await expect(box).toBeHidden({ timeout: 20_000 });
  }

  await page.getByRole("button", { name: /End round/i }).click();
  const dialog = page.getByRole("dialog", { name: /end/i });
  await expect(dialog).toBeVisible();
  if (opts.checkConfirm) {
    // Ending asks first; "Keep going" closes the dialog and the round carries on.
    await dialog.getByRole("button", { name: "Keep going" }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: /End round/i }).click();
  }
  await page.getByRole("button", { name: "End & see scorecard" }).click();
  await expect(page).toHaveURL(new RegExp(`/scorecard\\?round=${round}$`), { timeout: 60_000 });
}

test("a typed mock round saves the transcript and opens a real scorecard", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  await expect(page.getByTestId("overview-mock")).toHaveText(/No mock round scored yet/i);

  await playRound(page, 1, { checkConfirm: true });
  await expect(page.getByRole("heading", { level: 1, name: /tighten the script/i })).toBeVisible();
  await expect(page.getByTestId("delivery-stats")).toBeVisible();
  await expect(page.getByTestId("dim-content")).toBeVisible();
  await expect(page.getByTestId("round-tabs")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Start Round 2: HR/i })).toBeVisible();

  // One overall everywhere: scorecard, receipt and Overview.
  const overall = (await page.getByTestId("scorecard-overall").innerText()).trim();
  expect(overall).toMatch(/^\d+\.\d$/);
  await expect(page.getByTestId("receipt-overall")).toContainText(overall);
  await page.goto(`${jobUrl}/overview`);
  await expect(page.getByTestId("overview-overall")).toHaveText(overall);
  await expect(page.getByTestId("overview-readiness")).toHaveText("40%");
});

test("Drill this adds the fix to the question bank", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  await page.goto(`${jobUrl}/scorecard?round=1`);
  await page.getByTestId("top-fixes").getByRole("button", { name: "Drill this" }).first().click();
  await expect(page).toHaveURL(/\/questions\?q=/, { timeout: 30_000 });
  await expect(page.getByText("From your mock round").first()).toBeVisible();
});

test("Round 2 adds round tabs to the scorecard", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  await playRound(page, 2);
  const tabs = page.getByTestId("round-tabs");
  await expect(tabs).toBeVisible();
  await expect(tabs.getByRole("link", { name: /Round 2/i })).toHaveAttribute("aria-current", "page");
  await tabs.getByRole("link", { name: /Round 1/i }).click();
  await expect(page).toHaveURL(/\?round=1$/);
  await expect(page.getByRole("link", { name: /Start Round 2: HR/i })).toBeVisible();
});

test("log out, then log in with ?next= returns to that page", async ({ page }) => {
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  await page.getByTitle("Account menu").click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.goto(`${jobUrl}/company`);
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByText(/Email or password doesn.t match/i)).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/company$/);
});

test("signing up again with the same email offers to log in", async ({ page }) => {
  await fillStart(page);
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("Name", { exact: true }).fill("Asha Again");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /^Create account/ }).click();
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
  for (const step of ["overview", "resume", "company", "questions", "interview", "scorecard", "scorecard?round=1"]) {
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
