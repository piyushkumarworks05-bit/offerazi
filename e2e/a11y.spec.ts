import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { deleteTestAccount, fillStart } from "./helpers";

/*
 * Accessibility audit (WCAG 2.1 AA). Runs axe-core on every screen, and tabs through each
 * screen checking that every focused control shows a visible focus ring. Full findings go to
 * test-results/a11y/report.json; the test fails on any serious or critical axe issue,
 * colour contrast included (accent text uses the readable "-deep"/"-bright" shades from the theme).
 */

const email = `a11y.${Date.now()}@example.com`;
const password = "Rehearse-2026!";
/** One report folder per look (Playwright project): chromium = Filmi, pro-dark, pro-light. */
const outDir = () => path.join("test-results", "a11y", test.info().project.name);
const AXE = path.join("node_modules", "axe-core", "axe.min.js");
let jobUrl = "";

type Finding = { id: string; impact: string; help: string; nodes: string[] };
const report: Record<string, { axe: Finding[]; focus: string[] }> = {};

test.describe.configure({ mode: "serial" });
test.afterAll(async () => {
  fs.mkdirSync(outDir(), { recursive: true });
  fs.writeFileSync(path.join(outDir(), "report.json"), JSON.stringify(report, null, 2));
  await deleteTestAccount(email, password);
});

async function axe(page: Page): Promise<Finding[]> {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
    type Node = { target: string[]; any: { data?: { fgColor?: string; bgColor?: string; contrastRatio?: number; expectedContrastRatio?: string } }[] };
    return (r.violations as { id: string; impact: string; help: string; nodes: Node[] }[]).map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map((n) => {
        const d = n.any[0]?.data;
        const c = d?.contrastRatio ? ` [${d.fgColor} on ${d.bgColor} = ${d.contrastRatio}:1, needs ${d.expectedContrastRatio}]` : "";
        return n.target.join(" ") + c;
      }),
    }));
  });
}

/**
 * Tabs through up to 60 stops. A focus ring counts as visible when the focused control, or the
 * box around it, looks different focused than unfocused (outline, shadow, border or fill).
 */
async function focusRings(page: Page): Promise<string[]> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const missing: string[] = [];
  for (let i = 0; i <= 60; i++) {
    if (i < 60) await page.keyboard.press("Tab");
    const r = await page.evaluate((last) => {
      const w = window as unknown as { __a11yPrev?: { el: HTMLElement; snap: string; name: string } };
      const snap = (el: HTMLElement) =>
        [el, el.parentElement].filter(Boolean).map((n) => {
          const s = getComputedStyle(n as Element);
          return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.color].join(",");
        }).join("|");
      let result: string | null = null;
      const prev = w.__a11yPrev;
      if (prev && prev.el !== document.activeElement && snap(prev.el) === prev.snap) result = prev.name;
      const el = document.activeElement as HTMLElement | null;
      if (last || !el || el === document.body) { w.__a11yPrev = undefined; return { result, done: true }; }
      const name = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("name") || el.id || "").replace(/\s+/g, " ").trim().slice(0, 40);
      w.__a11yPrev = { el, snap: snap(el), name: `${el.tagName.toLowerCase()} "${name}"` };
      return { result, done: false };
    }, i === 60);
    if (r.result) missing.push(r.result);
    if (r.done) break;
  }
  return [...new Set(missing)];
}

async function audit(page: Page, key: string) {
  await page.waitForLoadState("networkidle");
  const found = await axe(page);
  const focus = await focusRings(page);
  report[key] = { axe: found, focus };
  return found.filter((f) => f.impact === "serious" || f.impact === "critical");
}

const fails: Record<string, string[]> = {};
function note(key: string, bad: Finding[]) {
  if (bad.length) fails[key] = bad.map((b) => `${b.id}: ${b.nodes.join(" | ")}`);
}

test("public screens", async ({ page }) => {
  test.setTimeout(180_000);
  for (const url of ["/", "/start", "/signup", "/login", "/forgot-password", "/privacy", "/terms"]) {
    await page.goto(url);
    note(url, await audit(page, url));
  }
});

test("signed-in screens", async ({ page }) => {
  test.setTimeout(480_000); // ~12 screens × axe + 60-stop focus walk; slow machines need the headroom
  await fillStart(page);
  await page.getByRole("button", { name: /Start the shoot/i }).click();
  await expect(page).toHaveURL(/\/signup/, { timeout: 30_000 });
  await page.getByLabel("ITEM 01 Name").fill("Asha Test");
  await page.getByLabel("ITEM 02 Email").fill(email);
  await page.getByLabel("ITEM 03 Password").fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Claim ticket/i }).click();
  await expect(page).toHaveURL(/\/onboarding\//, { timeout: 30_000 });
  note("onboarding", await audit(page, "onboarding"));
  await page.getByLabel("Role title").fill("Product Analyst");
  await page.getByLabel("Company name").fill("Paisa Labs");
  await page.getByRole("button", { name: /wrap on casting/i }).click();
  await page.getByRole("checkbox", { name: /Not scheduled yet/i }).check();
  await page.getByRole("button", { name: /Build my prep/i }).click();
  await page.getByRole("button", { name: /Go to my prep/i }).click({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/overview$/, { timeout: 20_000 });
  jobUrl = page.url().replace(/\/overview$/, "");

  for (const s of ["overview", "resume", "company", "questions", "interview"]) {
    await page.goto(`${jobUrl}/${s}`);
    note(s, await audit(page, s));
  }

  await page.goto(`${jobUrl}/room?round=1`);
  note("room (lobby)", await audit(page, "room (lobby)"));
  await page.getByRole("button", { name: /Enter the room/i }).click();
  const typeBtn = page.getByRole("button", { name: "Type instead" });
  await expect(typeBtn.or(page.getByRole("button", { name: "Speak instead" }))).toBeVisible();
  if (await typeBtn.isVisible()) await typeBtn.click();
  const box = page.locator("#typed-answer");
  await expect(box).toBeEnabled({ timeout: 30_000 });
  note("room (live)", await audit(page, "room (live)"));
  await box.fill("At Paisa Labs I cut weekly report time by 40 percent in 3 months.");
  await page.getByRole("button", { name: "Send answer" }).click();
  await expect(box).toBeHidden({ timeout: 20_000 });
  await page.getByRole("button", { name: /End round/i }).click();
  note("room (end dialog)", await audit(page, "room (end dialog)"));
  await page.getByRole("button", { name: "End & see scorecard" }).click();
  await expect(page).toHaveURL(/\/scorecard\?round=1$/, { timeout: 60_000 });
  note("scorecard", await audit(page, "scorecard"));

  for (const s of ["/app/settings", "/app/new"]) {
    await page.goto(s);
    note(s, await audit(page, s));
  }
});


test("no serious or critical accessibility issues on any screen", () => {
  expect(fails).toEqual({});
});
