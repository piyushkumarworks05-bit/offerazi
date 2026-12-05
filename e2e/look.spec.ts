import { expect, test, type Page } from "@playwright/test";
import { deleteTestAccount, fillStart, logIn } from "./helpers";

/*
 * Look switch (Milestone 5): the Filmi / Pro choice and the Pro mode are saved in cookies,
 * drawn by the server (no flash), survive a refresh and a logout/login, and never change
 * the public pages, which always stay Filmi.
 */

const email = `look.${Date.now()}@example.com`;
const password = "Rehearse-2026!";

test.describe.configure({ mode: "serial" });
test.afterAll(async () => deleteTestAccount(email, password));

const html = (page: Page) => page.locator("html");

test("look and mode persist across refresh and logout/login; public pages stay Filmi", async ({ page }) => {
  test.setTimeout(180_000);

  // Sign up and land in the app.
  await fillStart(page);
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("Name", { exact: true }).fill("Asha Test");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /^Create account/ }).click();
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  await expect(html(page)).toHaveAttribute("data-look", "filmi");

  // Settings: pick Pro, then Light.
  await page.goto("/app/settings");
  const look = page.getByRole("group", { name: "Look" });
  await look.getByText("Pro", { exact: true }).click();
  await expect(html(page)).toHaveAttribute("data-look", "pro");
  const mode = page.getByRole("group", { name: "Mode" });
  await mode.getByText("Light", { exact: true }).click();
  await expect(html(page)).toHaveAttribute("data-mode", "light");

  // Refresh: the server draws Pro light straight away.
  const res = await page.reload();
  expect(await res!.text()).toMatch(/<html[^>]*data-look="pro"[^>]*data-mode="light"/);
  await expect(page.getByRole("radio", { name: /^Pro/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();

  // Public pages stay Filmi, and going back to the app restores Pro.
  await page.goto("/");
  await expect(html(page)).toHaveAttribute("data-look", "filmi");
  await page.goto("/app/settings");
  await expect(html(page)).toHaveAttribute("data-look", "pro");

  // Log out and back in: the choice is still there.
  await page.getByRole("button", { name: /Log out/i }).click();
  await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
  await expect(html(page)).toHaveAttribute("data-look", "filmi");
  await logIn(page, email, password, "/app/settings");
  await expect(page).toHaveURL(/\/app\/settings/, { timeout: 30_000 });
  await expect(html(page)).toHaveAttribute("data-look", "pro");
  await expect(html(page)).toHaveAttribute("data-mode", "light");

  // Quick toggle in the avatar menu switches back to Filmi.
  await page.getByTitle("Account menu").click();
  await page.getByRole("menuitem", { name: "Switch to Filmi look" }).click();
  await expect(html(page)).toHaveAttribute("data-look", "filmi");
  await page.reload();
  await expect(html(page)).toHaveAttribute("data-look", "filmi");
  await expect(page.getByRole("radio", { name: /^Filmi/ })).toBeChecked();
});
