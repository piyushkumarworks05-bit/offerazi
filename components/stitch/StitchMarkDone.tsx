"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setStepStatus } from "@/app/actions/progress";
import { useToast } from "@/components/ui/Toast";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { Step } from "@/lib/steps";

/** Marks a prep step done (and can undo it). Lives in the BottomBar, so it is a secondary button. */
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
      <span className="inline-flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-fg">
          <Icon name="check_circle" fill className="icon-md text-action" />
          {doneLabel}
        </span>
        <button type="button" onClick={toggle} disabled={pending} className="tap-target rounded-full px-2 text-sm text-muted underline underline-offset-2 hover:text-fg">
          Undo
        </button>
      </span>
    );
  }
  return (
    <button type="button" onClick={toggle} disabled={pending} aria-busy={pending || undefined} className={buttonClasses("secondary", "sm")}>
      <Icon name={pending ? "progress_activity" : "check"} className={pending ? "icon-sm animate-spin" : "icon-sm"} />
      {label}
    </button>
  );
}
