"use client";

import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

export type TaskKey = "cv" | "resume" | "company" | "questions";
export type TaskState = "waiting" | "running" | "done" | "failed" | "skipped";
export type Failure = { key: TaskKey; message: string } | null;

/** A local date as YYYY-MM-DD. */
export function isoOf(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function todayIso() {
  return isoOf(new Date());
}

/**
 * Onboarding header: solid, 56px. Logo mark, "Step N of 3" with a thin progress bar, and an Exit link.
 * Exit goes to the user's prep list; the job stays saved and they can come back to it.
 */
export function OnboardingHeader({ step }: { step: 1 | 2 | 3 }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-bg">
      <div className="mx-auto flex h-14 max-w-content items-center gap-4 px-page">
        <Link href="/app" aria-label="Offerazi home" className="inline-flex min-h-tap items-center rounded-md">
          <LogoMark size={28} />
        </Link>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-3">
          <p className="shrink-0 text-sm font-semibold text-fg-strong" aria-live="polite">
            Step {step} of 3
          </p>
          <div
            role="progressbar"
            aria-label="Setup progress"
            aria-valuemin={1}
            aria-valuemax={3}
            aria-valuenow={step}
            className="h-1 w-full max-w-40 overflow-hidden rounded-full bg-card-2"
          >
            <div className="h-full rounded-full bg-action transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        </div>
        <Link href="/app" className="inline-flex min-h-tap items-center rounded-md px-2 text-sm font-semibold text-muted transition-colors hover:text-fg-strong">
          Exit
        </Link>
      </div>
    </header>
  );
}

/** The page every onboarding step sits in: header, then a centred column. */
export function OnboardingPage({ step, wide, children }: { step: 1 | 2 | 3; wide?: boolean; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg font-sans text-fg">
      <OnboardingHeader step={step} />
      <main id="main" className={cn("mx-auto flex w-full flex-1 flex-col px-page py-8 sm:py-12", wide ? "max-w-3xl" : "max-w-xl")}>
        {children}
      </main>
    </div>
  );
}

/** A step title that takes focus when the step changes (keyboard and screen-reader users land on it). */
export function StepTitle({ headingRef, title, sub }: { headingRef: RefObject<HTMLHeadingElement | null>; title: ReactNode; sub: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 ref={headingRef} tabIndex={-1} className="font-display text-h1 text-balance text-fg-strong uppercase outline-none">
        {title}
      </h1>
      <p className="mt-2 text-body-l text-pretty text-fg">{sub}</p>
    </div>
  );
}
