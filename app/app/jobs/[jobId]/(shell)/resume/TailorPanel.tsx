"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { tailorResume } from "@/app/actions/resume";
import { ReplaceCv } from "@/components/app/ReplaceCv";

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

  const lime =
    "flex items-center gap-2 bg-lime hover:bg-lime/90 text-ink-fg font-body-md text-body-md font-extrabold px-6 h-control-md rounded-full shadow-[0_4px_0_0_var(--c-shadow)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer";

  /* Uses the Stitch 04 dark ticket-card classes (score-stub look) for the three waiting states. */
  return (
    <section
      aria-labelledby="tailor"
      data-testid="tailor-panel"
      className="bg-surface-container-lowest text-primary-fg rounded-2xl p-6 border-2 border-primary-edge/30 shadow-[0_6px_0_0_var(--c-shadow)] relative overflow-hidden mb-space-xl"
    >
      <div aria-hidden className="absolute -left-3 top-[58px] w-6 h-6 rounded-full bg-ink border-r-2 border-primary-edge/30 z-20"></div>
      <div aria-hidden className="absolute -right-3 top-[58px] w-6 h-6 rounded-full bg-ink border-l-2 border-primary-edge/30 z-20"></div>
      <div className="pb-3 mb-4 border-b-2 border-dashed border-primary-edge/20 flex items-center justify-between flex-wrap gap-2">
        <span className="font-label-caps text-xs uppercase tracking-caps text-outline font-mono">STUB #00 // EDIT SUITE</span>
        <span className="font-label-caps text-xs bg-lime text-ink-fg px-2 py-1 rounded font-extrabold uppercase tracking-caps shadow-[0_1px_0_0_var(--c-shadow)]">
          {running ? "ROLLING" : message ? "RETAKE" : "READY"}
        </span>
      </div>
      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="tailor" className="flex items-center gap-2 font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            <span aria-hidden className="material-symbols-outlined text-gold-fg animate-spin motion-reduce:animate-none">progress_activity</span> Editing your cut
          </h2>
          <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
            {stage}… <span className="font-label-caps text-xs text-outline">{seconds}s</span>
          </p>
          <p className="mt-1 font-body-sm text-body-sm text-outline">This usually takes under a minute. You can stay on this page.</p>
          <div aria-hidden className="mt-6 w-full h-2 bg-surface-container-highest rounded-full overflow-hidden border border-border-dark/60 p-[1px]">
            <div className="h-full bg-lime rounded-full shadow-[0_0_8px_var(--c-lime)] transition-all duration-1000" style={{ width: `${Math.min(92, 8 + seconds * 1.6)}%` }}></div>
          </div>
        </div>
      ) : message ? (
        <div>
          <h2 id="tailor" className="flex items-center gap-2 font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            <span aria-hidden className="material-symbols-outlined text-pink-fg">{cvProblem ? "description" : "traffic"}</span>
            {cvProblem ? "We couldn't read your CV" : "Cut! Let's try that again"}
          </h2>
          <p className="mt-3 font-body-md text-body-md text-on-surface-variant" role="alert">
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
              <button type="button" onClick={run} className={lime}>
                <span aria-hidden className="material-symbols-outlined icon-md font-bold">refresh</span>
                <span>Try again</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <h2 id="tailor" className="font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            Ready for the edit
          </h2>
          <p className="mt-3 font-body-md text-body-md text-on-surface-variant">We&apos;ll match your CV to this job and suggest 10 to 15 changes. You approve every one.</p>
          <button type="button" onClick={run} className={`${lime} mt-6`}>
            <span aria-hidden className="material-symbols-outlined icon-md font-bold">auto_fix_high</span>
            <span>Tailor my résumé</span>
          </button>
        </div>
      )}
    </section>
  );
}
