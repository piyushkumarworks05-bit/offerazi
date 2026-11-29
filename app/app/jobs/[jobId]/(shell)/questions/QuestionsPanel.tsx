"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { writeQuestions } from "@/app/actions/questions";

const STAGES = ["Reading the job post", "Matching it to your CV", "Adding what their website says", "Writing why they ask each one"];

/** Shown until the bank exists: start it, watch progress, or try again. Same ticket card as the brief panel. */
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
    <section aria-labelledby="questions-panel" data-testid="questions-panel" className="bg-surface-container-lowest text-primary-fg rounded-2xl p-6 border-2 border-primary-edge/30 shadow-[0_6px_0_0_var(--c-shadow)] relative overflow-hidden mb-space-xl">
      <div aria-hidden className="absolute -left-3 top-[58px] w-6 h-6 rounded-full bg-ink border-r-2 border-primary-edge/30 z-20"></div>
      <div aria-hidden className="absolute -right-3 top-[58px] w-6 h-6 rounded-full bg-ink border-l-2 border-primary-edge/30 z-20"></div>
      <div className="pb-3 mb-4 border-b-2 border-dashed border-primary-edge/20 flex items-center justify-between flex-wrap gap-2">
        <span className="font-label-caps text-xs uppercase tracking-caps text-outline font-mono">STUB #03 // WRITERS&apos; ROOM</span>
        <span className="font-label-caps text-xs bg-lime text-ink-fg px-2 py-1 rounded font-extrabold uppercase tracking-caps shadow-[0_1px_0_0_var(--c-shadow)]">
          {running ? "ROLLING" : message ? "RETAKE" : "READY"}
        </span>
      </div>

      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="questions-panel" className="flex items-center gap-2 font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            <span aria-hidden className="material-symbols-outlined text-gold-fg animate-spin motion-reduce:animate-none">progress_activity</span> Writing your script
          </h2>
          <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
            {stage}… <span className="font-label-caps text-xs text-outline">{seconds}s</span>
          </p>
          <p className="mt-1 font-body-sm text-body-sm text-outline">Usually under a minute. These are likely questions, not leaked ones.</p>
          <div aria-hidden className="mt-6 w-full h-2 bg-surface-container-highest rounded-full overflow-hidden border border-border-dark/60 p-[1px]">
            <div className="h-full bg-lime rounded-full shadow-[0_0_8px_var(--c-lime)] transition-all duration-1000" style={{ width: `${Math.min(92, 8 + seconds * 1.4)}%` }}></div>
          </div>
        </div>
      ) : (
        <div>
          <h2 id="questions-panel" className="flex items-center gap-2 font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            {message && <span aria-hidden className="material-symbols-outlined text-pink-fg">quiz</span>}
            {message ? "Cut! We couldn't write the questions" : "Ready to write your 40 questions"}
          </h2>
          {message ? (
            <p className="mt-3 font-body-md text-body-md text-on-surface-variant" role="alert">
              {message}
            </p>
          ) : (
            <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
              12 about the role, 10 about your CV, 10 behavioural and 8 about the company. Each one says why interviewers ask it.
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={run}
              className="flex items-center gap-2 bg-lime hover:bg-lime/90 text-ink-fg font-body-md text-body-md font-extrabold px-6 py-3 rounded-xl shadow-[0_4px_0_0_var(--c-shadow)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <span aria-hidden className="material-symbols-outlined text-xl font-bold">{message ? "refresh" : "edit_note"}</span>
              <span>{message ? "Try again" : "Write my questions"}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
