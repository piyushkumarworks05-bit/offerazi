import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { deleteTestAccount, fillStart, logIn } from "./helpers";

/*
 * Worst-case data audit (break-ui). Real values a user could type, at the limits the app accepts
 * (name, role and company are capped at 80 characters). Every screen is checked at 320px, 390px, 1280px,
 * 1440px and 1440px with text at 200%, for sideways scroll and for text cut off by its box.
 */

const email = `bartholomew.fitzgerald.e2e.${Date.now()}@northwind-industries-holdings.example.com`;
const password = "Rehearse-2026!";
const NAME = "Venkata Sai Lakshmi Narasimha Subrahmanya Chaitanya Aleksandra Wiśniewska-Reddy"; // 80
const ROLE = "Senior Associate Product Manager, Payments Risk & Fraud Infrastructure (APAC)"; // 78
const COMPANY = "Northwind Industries Holdings Financial Services & Payments Private Limited"; // 75
const ANSWER =
  "So at Northwind Industries Holdings I owned the chargeback-reconciliation workstream end to end, which honestly started as a spreadsheet nobody trusted, and over roughly 14 months we rebuilt it into a pipeline that cut manual review by 63 percent, saved about 1,284 analyst hours a quarter, and let the fraud team ship three new rules without waiting on engineering, although I should say the first two quarters were messy because the vendor feed changed format twice.";

const SCREENS = ["overview", "resume", "company", "questions", "interview", "scorecard?round=1"];
const VIEWS = [
  { label: "320", width: 320, height: 800, zoom: false },
  { label: "390", width: 390, height: 844, zoom: false },
  { label: "1280", width: 1280, height: 800, zoom: false },
  { label: "1440", width: 1440, height: 900, zoom: false },
  { label: "1440-text200", width: 1440, height: 900, zoom: true },
];

/** One report folder per look (Playwright project): chromium = Filmi, pro-dark, pro-light. */
const outDir = () => path.join("test-results", "worst-case", test.info().project.name);
let jobUrl = "";

test.describe.configure({ mode: "serial" });
test.afterAll(async () => {
  await deleteTestAccount(email, password);
});

/** Text pushed past the page edge, or cut off by a box with overflow hidden (and no ellipsis). */
async function breaks(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const vw = window.innerWidth;
    if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrolls sideways (${document.documentElement.scrollWidth}px > ${vw}px)`);
    const label = (el: Element) => {
      const t = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 50);
      return `${el.tagName.toLowerCase()}${el.getAttribute("data-testid") ? `[${el.getAttribute("data-testid")}]` : ""} "${t}"`;
    };
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      // Screen-reader-only text is 1px on purpose.
      return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && !el.closest(".sr-only");
    };
    for (const el of document.querySelectorAll("body *")) {
      if (!visible(el) || el.closest("[aria-hidden=true]")) continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 1);
      if (!hasText) continue;
      const s = getComputedStyle(el);
      // Own box clips its text.
      if ((s.overflowX === "hidden" || s.overflowX === "clip") && s.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 2) {
        out.push(`clipped inside itself: ${label(el)}`);
        continue;
      }
      // An overflow-hidden ancestor cuts it off.
      const r = el.getBoundingClientRect();
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ps = getComputedStyle(p);
        if (ps.position === "fixed") break;
        if (ps.overflowX !== "visible") {
          const pr = p.getBoundingClientRect();
          if (ps.overflowX !== "auto" && ps.overflowX !== "scroll" && (r.right > pr.right + 2 || r.left < pr.left - 2)) out.push(`cut off by parent: ${label(el)}`);
          break;
        }
      }
      if (r.right > vw + 2 && s.position !== "fixed") out.push(`past the screen edge: ${label(el)}`);
    }
    return [...new Set(out)].slice(0, 25);
  });
}

/** The main button: at most one in the first screen, and at least one there when the page has one. */
async function mainButton(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const shown = [...document.querySelectorAll("a.bg-action, button.bg-action")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== "hidden";
    });
    const inView = shown.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight;
    });
    const name = (el: Element) => `"${(el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40)}"`;
    if (shown.length && !inView.length) out.push(`main button below the fold: ${name(shown[0])}`);
    if (inView.length > 1) out.push(`more than one main button on screen: ${inView.map(name).join(", ")}`);
    return out;
  });
}

/** Every view of the page as it stands now, then back to the default size and text. */
async function shots(page: Page, screen: string) {
  for (const v of VIEWS) await check(page, screen, v);
  await page.evaluate(() => (document.documentElement.style.fontSize = ""));
  await page.setViewportSize({ width: 1280, height: 800 });
}

test("set up a worst-case account and one scored round", async ({ page }) => {
  test.setTimeout(420_000);
  await page.goto("/");
  await shots(page, "landing");
  for (const p of ["login", "forgot-password"]) {
    await page.goto(`/${p}`);
    await shots(page, p);
  }
  await fillStart(page);
  await shots(page, "start");
  await page.getByRole("button", { name: /^Continue/ }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("Name", { exact: true }).fill(NAME);
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("checkbox").check();
  await shots(page, "signup");
  await page.getByRole("button", { name: /^Create account/ }).click();
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  await page.getByLabel("Role title").fill(ROLE);
  await page.getByLabel("Company name").fill(COMPANY);
  await shots(page, "onboarding-1");
  await page.getByRole("button", { name: /^Continue/ }).click();
  await page.getByRole("button", { name: "In 5 days (recommended)" }).click();
  await shots(page, "onboarding-2");
  await page.getByRole("button", { name: /Build my prep/i }).click();
  await expect(page.getByRole("button", { name: /Go to my prep/i })).toBeEnabled({ timeout: 60_000 });
  await shots(page, "onboarding-3");
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  jobUrl = page.url().replace(/\/overview$/, "");

  // Open every AI step once so their content exists, then play one round.
  for (const s of ["resume", "company", "questions"]) {
    await page.goto(`${jobUrl}/${s}`);
    await page.waitForLoadState("networkidle");
  }
  await page.goto(`${jobUrl}/interview?round=1`);
  await page.getByRole("link", { name: /^Join Round/ }).click();
  const typeBtn = page.getByRole("button", { name: "Type instead" });
  await expect(typeBtn.or(page.getByRole("button", { name: "Speak instead" }))).toBeVisible();
  if (await typeBtn.isVisible()) await typeBtn.click();
  const box = page.locator("#typed-answer");
  for (let i = 0; i < 2; i++) {
    await expect(box).toBeEnabled({ timeout: 30_000 });
    await box.fill(ANSWER);
    await page.getByRole("button", { name: "Send answer" }).click();
    await expect(box).toBeHidden({ timeout: 20_000 });
  }
  // Leave the room mid-question so the room itself is audited in its busiest state.
  for (const v of VIEWS) await check(page, "room", v);
  await page.getByRole("button", { name: /End round/i }).click();
  await page.getByRole("button", { name: "End & see scorecard" }).click();
  await expect(page).toHaveURL(/\/scorecard\?round=1$/, { timeout: 60_000 });
});

const found: Record<string, string[]> = {};

async function check(page: Page, screen: string, v: (typeof VIEWS)[number]) {
  await page.setViewportSize({ width: v.width, height: v.height });
  await page.evaluate((zoom) => {
    document.documentElement.style.fontSize = zoom ? "200%" : "";
  }, v.zoom);
  await page.waitForTimeout(300);
  const key = `${screen.replace(/[?=]/g, "_")} @ ${v.label}`;
  const b = await breaks(page);
  // Desktop rule: one main (lime) button per screen, visible without scrolling.
  if (!v.zoom && v.width >= 1280) b.push(...(await mainButton(page)));
  if (b.length) found[key] = b;
  fs.mkdirSync(outDir(), { recursive: true });
  await page.screenshot({ path: path.join(outDir(), `${key.replace(/ @ /, "--")}.png`), fullPage: true });
}

test("every screen holds up with worst-case data", async ({ page }) => {
  test.setTimeout(600_000);
  await logIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
  for (const screen of [...SCREENS, "../../settings", "../../new"]) {
    const url = screen.startsWith("../../") ? `/app/${screen.slice(6)}` : `${jobUrl}/${screen}`;
    for (const v of VIEWS) {
      await page.setViewportSize({ width: v.width, height: v.height });
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      await check(page, screen.replace("../../", ""), v);
    }
  }
  fs.writeFileSync(path.join(outDir(), "report.json"), JSON.stringify(found, null, 2));
  expect(found).toEqual({});
});
