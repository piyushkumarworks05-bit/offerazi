"use client";

import type { RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { OnboardingPage, StepTitle } from "./shared";

type Props = {
  role: string;
  company: string;
  initialRole: string;
  initialCompany: string;
  errors: { role?: string | null; company?: string | null };
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRole: (v: string) => void;
  onCompany: (v: string) => void;
  onBlurRole: () => void;
  onBlurCompany: () => void;
  onSubmit: () => void;
};

/** "We read this from your link": guessed values are never "confirmed", so ask the user to check them. */
function GuessBadge({ value, initial }: { value: string; initial: string }) {
  if (!initial.trim() || value.trim() !== initial.trim()) return null;
  return (
    <span data-testid="guess-badge" className="text-xs font-semibold text-muted">
      We read this from your job post. Check it.
    </span>
  );
}

/** Step 1: confirm the company and the role we read from the job post. */
export function SceneCast(p: Props) {
  return (
    <OnboardingPage step={1}>
      <StepTitle headingRef={p.headingRef} title="Who's casting you?" sub="Check the company and the role. Fix either one if we got it wrong." />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          p.onSubmit();
        }}
      >
        <Card pad="lg" className="flex flex-col gap-5 max-sm:p-6">
          <Input
            label="Company name"
            type="text"
            value={p.company}
            maxLength={80}
            autoComplete="organization"
            placeholder="e.g. Paisa Labs"
            error={p.errors.company}
            labelRight={<GuessBadge value={p.company} initial={p.initialCompany} />}
            onChange={(e) => p.onCompany(e.target.value)}
            onBlur={p.onBlurCompany}
          />
          <Input
            label="Role title"
            type="text"
            value={p.role}
            maxLength={80}
            placeholder="e.g. Product Analyst"
            error={p.errors.role}
            labelRight={<GuessBadge value={p.role} initial={p.initialRole} />}
            onChange={(e) => p.onRole(e.target.value)}
            onBlur={p.onBlurRole}
          />
          <Button type="submit" size="lg" iconRight="arrow_forward" className="w-full">
            Continue
          </Button>
        </Card>
      </form>
      <p className="mt-4 text-center text-sm text-muted">Next: your interview date. Then we build your prep.</p>
    </OnboardingPage>
  );
}
