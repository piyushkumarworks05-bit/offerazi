import { expect, test } from "@playwright/test";
import { guessCompany } from "../lib/guess";

// Audit problem #1: the company was read as "Careers" from careers links and shown as confirmed.
test.describe("guessCompany", () => {
  const cases: [string, string][] = [
    ["https://careers.paisalabs.in/jobs/analyst", "Paisalabs"],
    ["https://jobs.kashflow.com/openings/42", "Kashflow"],
    ["https://www.rupeegate.co.in/careers", "Rupeegate"],
    ["https://careers.acme-robotics.com", "Acme Robotics"],
    ["https://boards.greenhouse.io/paisalabs/jobs/123", "Paisalabs"],
    ["https://jobs.lever.co/kashflow/abc", "Kashflow"],
    ["https://jobs.ashbyhq.com/rupeegate", "Rupeegate"],
    ["https://apply.workable.com/acme/j/1", "Acme"],
    ["not a url", ""],
  ];
  for (const [url, want] of cases) {
    test(`${url} → "${want}"`, () => {
      expect(guessCompany(url)).toBe(want);
      expect(guessCompany(url)).not.toMatch(/^(careers|jobs|www|apply|boards)$/i);
    });
  }
});
