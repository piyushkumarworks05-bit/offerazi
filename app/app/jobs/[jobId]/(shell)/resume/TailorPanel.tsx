"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { tailorResume } from "@/app/actions/resume";
import { ReplaceCv } from "@/components/app/ReplaceCv";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const STAGES = ["Reading your CV", "Pulling the job's keywords", "Rewriting your lines", "Checking nothing is invented"];

/** Shown until the tailored résumé exists: start it, watch progress, or recover from an error. */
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
    <section aria-labelledby="tailor" className="mt-8 rounded-ticket border-2 border-black bg-card p-6 shadow-[var(--shadow-ticket)] sm:p-8" data-testid="tailor-panel">
      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="tailor" className="flex items-center gap-3 font-display text-3xl text-fg-strong uppercase">
            <Icon name="progress_activity" className="animate-spin text-gold" /> Editing your cut
          </h2>
          <p className="mt-2 text-muted">
            {stage}… <span className="font-mono text-xs">{seconds}s</span>
          </p>
          <p className="mt-1 text-sm text-muted">This usually takes under a minute. You can stay on this page.</p>
          <div className="mt-5 h-3 overflow-hidden rounded-full border-2 border-black bg-card-3" aria-hidden>
            <div className="h-full bg-lime transition-[width] duration-1000" style={{ width: `${Math.min(92, 8 + seconds * 1.6)}%` }} />
          </div>
        </div>
      ) : message ? (
        <div>
          <h2 id="tailor" className="flex items-center gap-3 font-display text-3xl text-fg-strong uppercase">
            <Icon name={cvProblem ? "description" : "traffic"} className="text-pink" /> {cvProblem ? "We couldn't read your CV" : "Cut! Let's try that again"}
          </h2>
          <p className="mt-2 text-fg" role="alert">
            {message}
          </p>
          <div className="mt-5 flex flex-wrap items-start gap-3">
            {cvProblem ? (
              <ReplaceCv
                jobId={jobId}
                onReplaced={() => {
                  setCvProblem(false);
                  run();
                }}
              />
            ) : (
              <Button icon="refresh" onClick={run}>
                Try again
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <h2 id="tailor" className="font-display text-3xl text-fg-strong uppercase">
            Ready for the edit
          </h2>
          <p className="mt-2 text-muted">We&apos;ll match your CV to this job and suggest 10 to 15 changes. You approve every one.</p>
          <Button className="mt-5" icon="auto_fix_high" onClick={run}>
            Tailor my résumé
          </Button>
        </div>
      )}
    </section>
  );
}
