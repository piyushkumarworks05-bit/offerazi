import { expect, test } from "@playwright/test";
import { pdfFile, sidewaysOverflow, VALID_JD, watchConsole } from "./helpers";

watchConsole(test);

test.describe("Public pages", () => {
  test("landing CTAs and nav go somewhere real", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Offerazi/i);
    for (const id of ["how-it-works", "meet-naisha", "scorecard"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    const hrefs = await page.locator("a[href]").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    expect(hrefs.filter((h) => h === "" || h === "#")).toEqual([]);
    await page.locator('a[href="/start"]').first().click();
    await expect(page).toHaveURL(/\/start$/);
  });

  test("/start validates every field kindly", async ({ page }) => {
    await page.goto("/start");
    const upload = page.getByLabel("Upload your CV (PDF or DOCX, up to 5 MB)");

    await upload.setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("png") });
    await expect(page.getByText("That file type won't work. Upload a PDF or DOCX.")).toBeVisible();

    await upload.setInputFiles(pdfFile("huge.pdf", 6 * 1024 * 1024));
    await expect(page.getByText(/The limit is 5 MB/)).toBeVisible();

    await upload.setInputFiles(pdfFile());
    await expect(page.getByTestId("cv-name")).toHaveText("my-cv.pdf");

    const jd = page.getByLabel("Job description");
    await jd.fill("Too short");
    await jd.blur();
    await expect(page.getByRole("alert").filter({ hasText: /A bit short/ })).toBeVisible();

    const url = page.getByLabel("Company website");
    await url.fill("not a url");
    await url.blur();
    await expect(page.getByRole("alert").filter({ hasText: /link|URL|address|website/i })).toBeVisible();

    await jd.fill(VALID_JD);
    await url.fill("paisalabs.in");
    await url.blur();
    await page.getByRole("button", { name: /^Continue/ }).click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("signed-out visitors can't open the app", async ({ page }) => {
    await page.goto("/app/settings");
    await expect(page).toHaveURL(/\/login\?next=%2Fapp%2Fsettings/);
  });

  test("unknown pages show the 404 scene", async ({ page }) => {
    const res = await page.goto("/this-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByText(/THIS SCENE WAS CUT/i)).toBeVisible();
  });

  test("public pages fit a 390px phone without sideways scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/", "/start", "/signup", "/login", "/forgot-password", "/terms", "/privacy"]) {
      await page.goto(path);
      const offenders = await sidewaysOverflow(page);
      expect(offenders, `${path} overflows at 390px`).toEqual([]);
    }
  });
});
