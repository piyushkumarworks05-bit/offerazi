import { defineConfig, devices } from "@playwright/test";

// Tests run their own server on port 3100 with the fake AI switched on (LLM_MOCK=1), so they
// never spend AI credits and never clash with `npm run dev`. Set REAL_AI=1 to run the one
// real-AI smoke test against your actual model instead.
const realAi = process.env.REAL_AI === "1";
const PORT = 3100;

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
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { LLM_MOCK: realAi ? "0" : "1", NODE_OPTIONS: "--use-system-ca" },
    // With real AI, show the server log so you can see which provider answered ("[ai] ... answered by ...").
    stdout: realAi ? "pipe" : "ignore",
  },
});
