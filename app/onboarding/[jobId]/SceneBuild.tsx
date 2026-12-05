"use client";

import type { RefObject } from "react";
import { ReplaceCv } from "@/components/app/ReplaceCv";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { premiereLabel } from "@/lib/steps";
import { OnboardingPage, StepTitle, type Failure, type TaskKey, type TaskState } from "./shared";

type Props = {
  jobId: string;
  company: string;
  date: string | null;
  tasks: Record<TaskKey, TaskState>;
  failure: Failure;
  pct: number;
  allDone: boolean;
  skippedAny: boolean;
  finishing: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRetryCv: () => void;
  onRetry: (key: TaskKey) => void;
  onSkip: (key: TaskKey) => void;
  onFinish: () => void;
};

const STATE_TEXT: Record<TaskState, string> = {
  waiting: "Waiting",
  running: "Working…",
  done: "Done",
  failed: "Needs you",
  skipped: "Skipped",
};

function StateIcon({ state }: { state: TaskState }) {
  if (state === "done") return <Icon name="check_circle" className="icon-md text-good-fg" />;
  if (state === "running") return <Icon name="progress_activity" className="icon-md animate-spin text-link motion-reduce:animate-none" />;
  if (state === "failed") return <Icon name="error" className="icon-md text-danger" />;
  if (state === "skipped") return <Icon name="skip_next" className="icon-md text-muted" />;
  return <Icon name="radio_button_unchecked" className="icon-md text-muted" />;
}

/** Step 3: build the prep (read the CV, tailor the resume, brief the company, write the questions). */
export function SceneBuild(p: Props) {
  const rows: { key: TaskKey; label: string; sub: string }[] = [
    { key: "cv", label: "Read your CV", sub: "We only use what's in it." },
    { key: "resume", label: "Tailor your Resume", sub: "Every line comes from your CV." },
    { key: "company", label: `Brief you on ${p.company}`, sub: "From their own website, with sources." },
    { key: "questions", label: "Write likely questions", sub: "Likely, not leaked." },
  ];
  const premiere = premiereLabel(p.date) ?? "Interview date not set yet";
  const status = p.allDone
    ? p.skippedAny
      ? "Your prep is ready. You can finish the skipped steps from their pages."
      : "Your prep is ready."
    : p.failure
      ? "Paused: one step needs you."
      : "This takes about a minute. You can stay on this page.";

  return (
    <OnboardingPage step={3} wide>
      <StepTitle headingRef={p.headingRef} title={p.allDone ? "That's a wrap." : "Rolling camera…"} sub={status} />
      <Card pad="lg" className="flex flex-col gap-6 max-sm:p-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="font-semibold text-fg-strong">{premiere}</span>
            <span className="tabular-nums text-muted">{p.pct}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Building your prep"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={p.pct}
            className="h-2 w-full overflow-hidden rounded-full bg-card-2"
          >
            <div className="h-full rounded-full bg-action transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${p.pct}%` }} />
          </div>
        </div>

        <ol className="flex flex-col divide-y divide-line rounded-field border border-line">
          {rows.map((r) => {
            const state = p.tasks[r.key];
            const failed = state === "failed" && p.failure?.key === r.key;
            return (
              <li key={r.key} data-testid={`task-${r.key}`} data-state={state} className={cn("flex flex-col gap-3 p-4", failed && "bg-danger-bg")}>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0">
                    <StateIcon state={state} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-fg-strong [overflow-wrap:anywhere]">{r.label}</p>
                    <p className="text-sm text-muted">{r.sub}</p>
                  </div>
                  <span className={cn("shrink-0 text-sm font-semibold", state === "done" ? "text-good-fg" : state === "failed" ? "text-danger" : "text-muted")}>
                    {STATE_TEXT[state]}
                  </span>
                </div>
                {failed && p.failure && (
                  <div className="flex flex-col gap-3 sm:pl-9">
                    <p role="alert" className="text-sm text-fg">
                      {p.failure.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {r.key === "cv" ? (
                        <ReplaceCv jobId={p.jobId} onReplaced={p.onRetryCv} variant="secondary" />
                      ) : (
                        <Button variant="secondary" size="md" icon="refresh" onClick={() => p.onRetry(r.key)}>
                          Try again
                        </Button>
                      )}
                      <Button variant="ghost" size="md" onClick={() => p.onSkip(r.key)}>
                        Skip this step
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <Button size="lg" iconRight="arrow_forward" disabled={!p.allDone} loading={p.finishing} onClick={p.onFinish} className="w-full sm:ml-auto sm:w-auto sm:min-w-48">
          {p.finishing ? "Opening…" : "Go to my prep"}
        </Button>
      </Card>
    </OnboardingPage>
  );
}
