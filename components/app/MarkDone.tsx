"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setStepStatus } from "@/app/actions/progress";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import type { Step } from "@/lib/steps";

/** The step's main action: marks it done (and can be undone). */
export function MarkDone({
  jobId,
  step,
  done,
  label = "Mark done",
  doneLabel = "Done",
  toastText = "Step marked done. Readiness updated.",
  variant = "lime",
}: {
  jobId: string;
  step: Step;
  done: boolean;
  label?: string;
  doneLabel?: string;
  toastText?: string;
  variant?: ButtonVariant;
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
      <span className="inline-flex flex-wrap items-center gap-3">
        <span className="inline-flex h-11 items-center gap-2 rounded-field border-2 border-lime px-4 text-sm font-bold text-lime-fg uppercase">
          <Icon name="check_circle" fill /> {doneLabel}
        </span>
        <button type="button" onClick={toggle} disabled={pending} className="text-xs text-muted underline hover:text-fg">
          Undo
        </button>
      </span>
    );
  }
  return (
    <Button variant={variant} icon="check" onClick={toggle} loading={pending}>
      {label}
    </Button>
  );
}
