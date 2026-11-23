"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setStepStatus } from "@/app/actions/progress";
import { useToast } from "@/components/ui/Toast";
import type { Step } from "@/lib/steps";

/** Marks a prep step done (and can undo it), drawn with the Stitch secondary-button classes. */
export function StitchMarkDone({
  jobId,
  step,
  done,
  label = "Mark done",
  doneLabel = "Done",
  toastText = "Step marked done. Readiness updated.",
}: {
  jobId: string;
  step: Step;
  done: boolean;
  label?: string;
  doneLabel?: string;
  toastText?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const isDone = optimistic ?? done;

  function toggle() {
    const target = !isDone;
    setOptimistic(target);
    startTransition(async () => {
      const res = await setStepStatus(jobId, step, target ? "done" : "in_progress");
      if (!res.ok) {
        setOptimistic(null);
        toast(res.message, "error");
        return;
      }
      toast(target ? toastText : "Marked as not done.", target ? "success" : "info");
      router.refresh();
      setOptimistic(null);
    });
  }

  if (isDone) {
    return (
      <span className="inline-flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-lime border border-lime/40 font-body-sm text-body-sm font-bold px-4 py-2.5 rounded-xl bg-lime/10">
          <span aria-hidden className="material-symbols-outlined text-[18px]">check_circle</span>
          <span>{doneLabel}</span>
        </span>
        <button type="button" onClick={toggle} disabled={pending} className="font-body-sm text-[12px] text-on-surface-variant underline hover:text-primary cursor-pointer">
          Undo
        </button>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-busy={pending || undefined}
      className="flex items-center gap-1.5 bg-surface-container-high hover:bg-surface-bright text-lime border border-border-dark hover:border-lime/40 font-body-sm text-body-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-[0_2px_0_0_#000000] cursor-pointer disabled:opacity-60"
    >
      <span aria-hidden className="material-symbols-outlined text-[18px]">{pending ? "progress_activity" : "check"}</span>
      <span>{label}</span>
    </button>
  );
}
