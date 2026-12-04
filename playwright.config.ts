import { defineConfig, devices } from "@playwright/test";

// Tests run their own server on port 3100 with the fake AI switched on (LLM_MOCK=1), so they
// never spend AI credits and never clash with `npm run dev`. Set REAL_AI=1 to run the one
// real-AI smoke test against your actual model instead.
const realAi = process.env.REAL_AI === "1";
const PORT = 3100;
const desktop = { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } };
const PRO_SPECS = /(a11y|worst-case).spec.ts/;
const lookCookies = (mode: "dark" | "light") => ({
  cookies: (["oz_look", "oz_mode"] as const).map((name) => ({
    name,
    value: name === "oz_look" ? "pro" : mode,
    domain: "localhost",
    path: "/",
    expires: -1,
    httpOnly: false,
    secure: false,
    sameSite: "Lax" as const,
  })),
  origins: [],
});

export default defineConfig({
  testDir: "./e2e",
  timeout: realAi ? 300_000 : 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // "chromium" runs everything in the default Filmi look. The two Pro projects re-run the
  // accessibility and worst-case checks with the Pro look cookies set (dark, then light).
  projects: [
    { name: "chromium", use: { ...desktop } },
    { name: "pro-dark", testMatch: PRO_SPECS, use: { ...desktop, storageState: lookCookies("dark") } },
    { name: "pro-light", testMatch: PRO_SPECS, use: { ...desktop, storageState: lookCookies("light") } },
  ],
  webServer: {
    // PW_SKIP_BUILD=1 reuses the last build (run "npm run build" with LLM_MOCK=1 first) when this machine builds slowly.
    command: `${process.env.PW_SKIP_BUILD ? "" : "npm run build && "}npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 600_000,
    env: { LLM_MOCK: realAi ? "0" : "1", NODE_OPTIONS: "--use-system-ca" },
    // With real AI, show the server log so you can see which provider answered ("[ai] ... answered by ...").
    stdout: realAi ? "pipe" : "ignore",
  },
});
