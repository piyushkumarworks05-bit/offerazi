import fs from "node:fs";
import type { Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { Document, Packer, Paragraph, TextRun } from "docx";
import { PDFDocument, StandardFonts } from "pdf-lib";

function readEnvLocal(): Record<string, string> {
  if (!fs.existsSync(".env.local")) return {};
  return Object.fromEntries(
    fs
      .readFileSync(".env.local", "utf8")
      .split(/\r?\n/)
      .filter((l) => l.includes("=") && !l.trimStart().startsWith("#"))
      .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
  );
}

/**
 * Deletes a test account (and its CV files) if it still exists, the same way the app's
 * "Delete my account" button does. Safe to call when the account is already gone.
 */
export async function deleteTestAccount(email: string, password: string) {
  const env = readEnvLocal();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return;
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    // "Invalid login credentials" means the account is already gone; anything else is worth a warning.
    if (error && !/invalid login credentials/i.test(error.message)) {
      console.warn(`Could not clean up test account ${email}: ${error.message}`);
    }
    return;
  }
  const uid = data.user.id;
  const { data: files } = await sb.storage.from("cvs").list(uid);
  const paths = (files ?? []).map((f) => `${uid}/${f.name}`);
  if (paths.length) await sb.storage.from("cvs").remove(paths);
  const { error: delError } = await sb.rpc("delete_my_account");
  if (delError) console.warn(`Could not delete test account ${email}: ${delError.message}`);
}

export const VALID_JD =
  "We are hiring a Product Analyst to join our growth team. You will write SQL every day, design and read A/B tests, " +
  "build dashboards for leadership, and work closely with product managers and engineers to decide what we ship next. " +
  "Two years of analytics experience preferred.";

/** A PDF with no readable text (like a scanned CV). */
export function pdfFile(name = "my-cv.pdf", bytes = 2048) {
  const head = Buffer.from("%PDF-1.4\n");
  return { name, mimeType: "application/pdf", buffer: Buffer.concat([head, Buffer.alloc(Math.max(0, bytes - head.length), 32)]) };
}

/** A fictional CV. Note: it never mentions SQL, so the test AI's "using SQL" line must wait for a skill check. */
export const CV_LINES: { text: string; bullet?: boolean; heading?: boolean }[] = [
  { text: "Asha Test" },
  { text: "asha@example.com · Bengaluru" },
  { text: "EXPERIENCE", heading: true },
  { text: "Intern, Tiffin Co, 2024" },
  { text: "Built weekly dashboards tracking 12 KPIs for the leadership team.", bullet: true },
  { text: "Assisted the product team with reporting across 4 user segments.", bullet: true },
  { text: "Worked with engineers to ship checkout improvements that reduced drop-off.", bullet: true },
  { text: "Ran user interviews with shop owners in two cities.", bullet: true },
  { text: "EDUCATION", heading: true },
  { text: "B.Com, Fictional University, 2024" },
  { text: "SKILLS", heading: true },
  { text: "Excel, Python, dashboards, user research" },
];

/** A real, text-based PDF CV. */
export async function cvPdf(name = "asha-cv.pdf") {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  CV_LINES.forEach((l, i) =>
    page.drawText(l.bullet ? `• ${l.text}` : l.text, { x: 50, y: 790 - i * 20, size: 11, font: l.heading || i === 0 ? bold : font }),
  );
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await doc.save()) };
}

/** A valid PDF page with no text on it, like a scanned photo of a CV. */
export async function blankPdf(name = "scanned.pdf") {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]).drawRectangle({ x: 50, y: 50, width: 200, height: 100 });
  return { name, mimeType: "application/pdf", buffer: Buffer.from(await doc.save()) };
}

/** The same CV as a DOCX. */
export async function cvDocx(name = "asha-cv.docx") {
  const doc = new Document({
    sections: [
      {
        children: CV_LINES.map(
          (l) => new Paragraph({ bullet: l.bullet ? { level: 0 } : undefined, children: [new TextRun({ text: l.text, bold: l.heading })] }),
        ),
      },
    ],
  });
  return {
    name,
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    buffer: await Packer.toBuffer(doc),
  };
}

type UploadFile = { name: string; mimeType: string; buffer: Buffer };

export async function fillStart(page: Page, opts: { url?: string; jd?: string; file?: UploadFile } = {}) {
  await page.goto("/start");
  await page.getByLabel("Upload your CV (PDF or DOCX, up to 5 MB)").setInputFiles(opts.file ?? (await cvPdf()));
  await page.getByLabel("Raw role specs").fill(opts.jd ?? VALID_JD);
  await page.getByLabel("Target URL").fill(opts.url ?? "careers.paisalabs.in/jobs/analyst");
}

export async function logIn(page: Page, email: string, password: string, next?: string) {
  await page.goto(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  await page.getByLabel("REGISTERED WORK EMAIL").fill(email);
  await page.getByLabel("SECURITY SCRIPT (PASSWORD)", { exact: true }).fill(password);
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
