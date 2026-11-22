import type { Page } from "@playwright/test";

export const VALID_JD =
  "We are hiring a Product Analyst to join our growth team. You will write SQL every day, design and read A/B tests, " +
  "build dashboards for leadership, and work closely with product managers and engineers to decide what we ship next. " +
  "Two years of analytics experience preferred.";

export function pdfFile(name = "my-cv.pdf", bytes = 2048) {
  const head = Buffer.from("%PDF-1.4\n");
  return { name, mimeType: "application/pdf", buffer: Buffer.concat([head, Buffer.alloc(Math.max(0, bytes - head.length), 32)]) };
}

export async function fillStart(page: Page, opts: { url?: string; jd?: string } = {}) {
  await page.goto("/start");
  await page.getByLabel("Upload your CV (PDF or DOCX, up to 5 MB)").setInputFiles(pdfFile());
  await page.getByLabel("Raw role specs").fill(opts.jd ?? VALID_JD);
  await page.getByLabel("Target URL").fill(opts.url ?? "careers.paisalabs.in/jobs/analyst");
}

export async function logIn(page: Page, email: string, password: string, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: /Enter prep rehearsal/i }).click();
}

/** Elements that make the page scroll sideways (ignores content clipped by an overflow-hidden parent). */
export async function sidewaysOverflow(page: Page) {
  return page.evaluate(() => {
    if (document.documentElement.scrollWidth <= window.innerWidth) return [];
    const clipped = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflowX !== "visible" || s.position === "fixed") return true;
      }
      return false;
    };
    return [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1 && !clipped(el) && getComputedStyle(el).position !== "fixed")
      .slice(0, 5)
      .map((el) => `${el.tagName}.${String(el.className).slice(0, 80)} → ${Math.round(el.getBoundingClientRect().right)}px`);
  });
}

/** Fails a test if the page logged a console error or threw an uncaught exception. */
export function watchConsole(test: typeof import("@playwright/test").test) {
  const errors: string[] = [];
  test.beforeEach(({ page }) => {
    errors.length = 0;
    page.on("console", (m) => {
      // Expected 400s from deliberately wrong logins / duplicate signups are network noise, not app errors.
      if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
  });
  test.afterEach(() => {
    if (errors.length) throw new Error(`Console errors:\n${errors.join("\n")}`);
  });
}
