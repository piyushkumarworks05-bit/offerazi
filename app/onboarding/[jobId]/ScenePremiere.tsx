"use client";

import type { RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox, Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { daysUntil } from "@/lib/steps";
import { OnboardingPage, StepTitle, isoOf, todayIso } from "./shared";

type Props = {
  date: string;
  notScheduled: boolean;
  error: string | null | undefined;
  saving: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onDate: (iso: string) => void;
  onTba: (on: boolean) => void;
  onBack: () => void;
  onSubmit: () => void;
};

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function addDays(base: Date, n: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

/** How hard the prep plan pushes, in plain words. */
function pace(days: number | null, tba: boolean) {
  if (tba) return "We'll keep a steady pace until you know the date.";
  if (days === null) return "Pick a day and we'll set your prep pace.";
  if (days >= 10) return `${days} days to go: a steady pace, about 2 hours a day.`;
  if (days >= 5) return `${days} days to go: a quicker pace, about 4 hours a day.`;
  if (days >= 2) return `${days} days to go: a fast pace, about 6 hours a day.`;
  return "Very soon: we'll focus on the essentials first.";
}

/** Step 2: pick the interview date (or say it isn't scheduled yet). */
export function ScenePremiere(p: Props) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const today = todayIso();
  // Seven days starting tomorrow; any other day goes in the date field.
  const week = Array.from({ length: 7 }, (_, i) => addDays(now, i + 1));
  const saturday = addDays(now, now.getDay() === 0 ? 6 : 6 - now.getDay());
  const nextMonth = new Date(now);
  nextMonth.setMonth(now.getMonth() + 1);
  const jumps = [
    { label: "This weekend", iso: isoOf(saturday) },
    { label: "In 5 days (recommended)", iso: isoOf(addDays(now, 5)) },
    { label: "In 2 weeks", iso: isoOf(addDays(now, 14)) },
    { label: "Next month", iso: isoOf(nextMonth) },
  ];
  const picked = !p.notScheduled && p.date ? p.date : "";
  const days = picked ? daysUntil(picked) : null;

  return (
    <OnboardingPage step={2} wide>
      <StepTitle headingRef={p.headingRef} title="When's the premiere?" sub="Pick your interview day. It sets how fast your prep plan moves." />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          p.onSubmit();
        }}
      >
        <Card pad="lg" className="flex flex-col gap-6 max-sm:p-6">
          <fieldset className="min-w-0">
            <legend className="mb-3 text-sm font-semibold text-fg">Next 7 days</legend>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {week.map((d) => {
                const iso = isoOf(d);
                const on = picked === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${LONG_DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`}
                    onClick={() => p.onDate(iso)}
                    className={cn(
                      "press flex min-h-16 flex-col items-center justify-center rounded-field border px-1 py-2 transition-colors",
                      on ? "border-fg-strong bg-card-3 text-fg-strong ring-1 ring-fg-strong" : "border-line bg-card-2 text-fg hover:border-muted",
                    )}
                  >
                    <span className={cn("text-xs font-semibold", on ? "text-fg" : "text-muted")}>{DAY_SHORT[d.getDay()]}</span>
                    <span className="text-lg font-bold tabular-nums">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick picks">
            {jumps.map((j) => (
              <Button key={j.label} variant="secondary" size="sm" aria-pressed={picked === j.iso} onClick={() => p.onDate(j.iso)}>
                {j.label}
              </Button>
            ))}
          </div>

          <div className="grid items-start gap-4 sm:grid-cols-2">
            <Input
              label="Or pick any date"
              type="date"
              min={today}
              value={picked}
              error={p.error}
              onChange={(e) => e.target.value && p.onDate(e.target.value)}
            />
            <div className="sm:pt-9">
              <Checkbox checked={p.notScheduled} onChange={p.onTba}>
                Not scheduled yet
              </Checkbox>
            </div>
          </div>

          <p aria-live="polite" className="rounded-field bg-card-2 px-4 py-3 text-sm text-fg">
            {pace(days, p.notScheduled)}
          </p>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button variant="secondary" size="lg" icon="arrow_back" onClick={p.onBack}>
              Back
            </Button>
            <Button type="submit" size="lg" iconRight="arrow_forward" loading={p.saving} className="sm:min-w-48">
              {p.saving ? "Saving…" : "Build my prep"}
            </Button>
          </div>
        </Card>
      </form>
    </OnboardingPage>
  );
}
