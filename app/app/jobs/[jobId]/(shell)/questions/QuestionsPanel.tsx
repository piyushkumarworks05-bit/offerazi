"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { writeQuestions } from "@/app/actions/questions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

const STAGES = ["Reading the job post", "Matching it to your CV", "Adding what their website says", "Writing why they ask each one"];

/** Shown until the bank exists: start it, watch progress, or try again. */
export function QuestionsPanel({ jobId, status, error }: { jobId: string; status: "pending" | "running" | "failed"; error: string | null }) {
  const router = useRouter();
  const [running, setRunning] = useState(status === "running");
  const [message, setMessage] = useState<string | null>(status === "running" ? null : error);
  const [seconds, setSeconds] = useState(0);
  const busy = useRef(false);

  const execute = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    void writeQuestions(jobId).then((res) => {
      busy.current = false;
      if (res.ok) {
        router.refresh();
        return;
      }
      setRunning(false);
      setMessage(res.message);
    });
  }, [jobId, router]);

  function run() {
    if (busy.current) return;
    setRunning(true);
    setMessage(null);
    setSeconds(0);
    execute();
  }

  useEffect(() => {
    if (status === "running") execute();
  }, [status, execute]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor(seconds / 10))];

  return (
    <Card as="section" aria-labelledby="questions-panel" data-testid="questions-panel" pad="lg" className="max-w-[720px]">
      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="questions-panel" className="flex items-center gap-2 text-h2 text-fg-strong">
            <Icon name="progress_activity" className="icon-md animate-spin text-muted motion-reduce:animate-none" /> Writing your questions
          </h2>
          <p className="mt-3 text-body-l text-fg">
            {stage}… <span className="text-caption text-muted tabular-nums">{seconds}s</span>
          </p>
          <p className="mt-1 text-body text-muted">Usually under a minute. These are likely questions, not leaked ones.</p>
          <div aria-hidden className="mt-6 h-2 w-full overflow-hidden rounded-full bg-card-3">
            <div className="h-full rounded-full bg-action transition-[width] duration-1000 ease-linear" style={{ width: `${Math.min(92, 8 + seconds * 1.4)}%` }} />
          </div>
        </div>
      ) : (
        <div>
          <h2 id="questions-panel" className="text-h2 text-fg-strong">
            {message ? "We couldn't write the questions" : "Ready to write your 40 questions"}
          </h2>
          {message ? (
            <p className="mt-3 text-body-l text-danger" role="alert">
              {message}
            </p>
          ) : (
            <p className="mt-3 max-w-[560px] text-body-l text-fg">
              12 about the role, 10 about your CV, 10 behavioural and 8 about the company. Each one says why interviewers ask it.
            </p>
          )}
          <div className="mt-6">
            <Button size="lg" onClick={run} icon={message ? "refresh" : "edit_note"}>
              {message ? "Try again" : "Write my questions"}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
