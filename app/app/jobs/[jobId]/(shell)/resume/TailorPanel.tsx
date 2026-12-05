"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { tailorResume } from "@/app/actions/resume";
import { ReplaceCv } from "@/components/app/ReplaceCv";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

const STAGES = ["Reading your CV", "Pulling the job's keywords", "Rewriting your lines", "Checking nothing is invented"];

/** Shown until the tailored resume exists: start it, watch progress, or recover from an error. */
export function TailorPanel({
  jobId,
  status,
  error,
  cvFailed,
}: {
  jobId: string;
  status: "pending" | "running" | "failed";
  error: string | null;
  cvFailed: boolean;
}) {
  const router = useRouter();
  const [running, setRunning] = useState(status === "running");
  const [message, setMessage] = useState<string | null>(status === "running" ? null : error);
  const [cvProblem, setCvProblem] = useState(cvFailed);
  const [seconds, setSeconds] = useState(0);
  const busy = useRef(false);

  /** Calls the server and shows the outcome (the "working" state is already on screen). */
  const execute = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    void tailorResume(jobId).then((res) => {
      busy.current = false;
      if (res.ok) {
        router.refresh();
        return;
      }
      setRunning(false);
      setMessage(res.message);
      setCvProblem(res.reason === "cv");
    });
  }, [jobId, router]);

  function run() {
    if (busy.current) return;
    setRunning(true);
    setMessage(null);
    setSeconds(0);
    execute();
  }

  // A run that started elsewhere (e.g. onboarding in another tab) is picked up and waited for.
  useEffect(() => {
    if (status === "running") execute();
  }, [status, execute]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor(seconds / 8))];

  return (
    <Card as="section" aria-labelledby="tailor" data-testid="tailor-panel" pad="lg" className="max-w-[720px]">
      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="tailor" className="flex items-center gap-2 text-h2 text-fg-strong">
            <Icon name="progress_activity" className="icon-md animate-spin text-muted motion-reduce:animate-none" /> Tailoring your resume
          </h2>
          <p className="mt-3 text-body-l text-fg">
            {stage}… <span className="text-caption text-muted tabular-nums">{seconds}s</span>
          </p>
          <p className="mt-1 text-body text-muted">This usually takes under a minute. You can stay on this page.</p>
          <div aria-hidden className="mt-6 h-2 w-full overflow-hidden rounded-full bg-card-3">
            <div className="h-full rounded-full bg-action transition-[width] duration-1000 ease-linear" style={{ width: `${Math.min(92, 8 + seconds * 1.6)}%` }} />
          </div>
        </div>
      ) : message ? (
        <div>
          <h2 id="tailor" className="text-h2 text-fg-strong">
            {cvProblem ? "We couldn't read your CV" : "Something went wrong. Let's try that again"}
          </h2>
          <p className="mt-3 text-body-l text-danger" role="alert">
            {message}
          </p>
          <div className="mt-6 flex flex-wrap items-start gap-3">
            {cvProblem ? (
              <ReplaceCv
                jobId={jobId}
                onReplaced={() => {
                  setCvProblem(false);
                  run();
                }}
              />
            ) : (
              <Button size="lg" onClick={run} icon="refresh">
                Try again
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <h2 id="tailor" className="text-h2 text-fg-strong">
            Ready to tailor your resume
          </h2>
          <p className="mt-3 max-w-[560px] text-body-l text-fg">We&apos;ll match your CV to this job and suggest 10 to 15 changes. You approve every one.</p>
          <div className="mt-6">
            <Button size="lg" onClick={run} icon="auto_fix_high">
              Tailor my resume
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
