"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { finishOnboarding, saveJobDetails } from "@/app/actions/jobs";
import { readCv, tailorResume } from "@/app/actions/resume";
import { ReplaceCv } from "@/components/app/ReplaceCv";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Checkbox, Input } from "@/components/ui/Input";
import { Sticker } from "@/components/ui/Sticker";
import { flashToast, useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { premiereLabel } from "@/lib/steps";

type TaskKey = "cv" | "resume" | "company" | "questions";
type TaskState = "waiting" | "running" | "done" | "failed" | "skipped";

// "cv" and "resume" run for real. Company research and questions arrive in Milestone 3, so they're previews.
const TASKS: { key: TaskKey; label: string; preview?: boolean }[] = [
  { key: "cv", label: "CV read" },
  { key: "resume", label: "Résumé tailored" },
  { key: "company", label: "Company researched", preview: true },
  { key: "questions", label: "Questions found", preview: true },
];
const ORDER: TaskKey[] = ["cv", "resume", "company", "questions"];
const WAITING: Record<TaskKey, TaskState> = { cv: "waiting", resume: "waiting", company: "waiting", questions: "waiting" };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function Onboarding({
  jobId,
  initialRole,
  initialCompany,
  initialDate,
  cvLabel,
  resumeAtBuild = false,
}: {
  jobId: string;
  initialRole: string;
  initialCompany: string;
  initialDate: string | null;
  cvLabel: string;
  resumeAtBuild?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(resumeAtBuild ? 3 : 1);
  const [role, setRole] = useState(initialRole);
  const [company, setCompany] = useState(initialCompany);
  const [date, setDate] = useState(initialDate ?? "");
  const [notScheduled, setNotScheduled] = useState(false);
  const [errors, setErrors] = useState<{ role?: string | null; company?: string | null; date?: string | null }>({});
  const [saving, setSaving] = useState(false);
  const [tasks, setTasks] = useState<Record<TaskKey, TaskState>>(WAITING);
  const [failure, setFailure] = useState<{ key: TaskKey; message: string } | null>(null);
  const [finishing, setFinishing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const running = useRef(false);
  const started = useRef(false);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  /** Runs the build from one task onwards: the real CV and résumé steps, then the two previews. */
  const build = useCallback(
    async (from: TaskKey) => {
      if (running.current) return;
      running.current = true;
      setFailure(null);
      const mark = (key: TaskKey, state: TaskState) => setTasks((t) => ({ ...t, [key]: state }));
      for (const key of ORDER.slice(ORDER.indexOf(from))) {
        mark(key, "running");
        if (key === "cv" || key === "resume") {
          const res = key === "cv" ? await readCv(jobId) : await tailorResume(jobId);
          if (!res.ok) {
            // A résumé run can discover the CV is unreadable; show that on the CV row.
            const failedKey: TaskKey = res.reason === "cv" ? "cv" : key;
            mark(key, "waiting");
            mark(failedKey, "failed");
            setFailure({ key: failedKey, message: res.message });
            running.current = false;
            return;
          }
        } else {
          await wait(key === "company" ? 1400 : 1100);
        }
        mark(key, "done");
      }
      running.current = false;
    },
    [jobId],
  );

  /** Skip a failed real step; the user can finish it any time on the Résumé page. */
  function skip(key: TaskKey) {
    setTasks((t) => ({ ...t, [key]: "skipped", ...(key === "cv" ? { resume: "skipped" as const } : {}) }));
    setFailure(null);
    void build("company");
  }

  // Arriving at step 3 (or coming back to it after a refresh) starts or resumes the build.
  useEffect(() => {
    if (step !== 3 || started.current) return;
    started.current = true;
    void build("cv");
  }, [step, build]);

  const roleErr = (v: string) => (v.trim().length < 2 ? "Add the role you're interviewing for." : null);
  const companyErr = (v: string) => (v.trim().length < 2 ? "Add the company name." : null);
  const dateErr = () => {
    if (notScheduled) return null;
    if (!date) return "Pick the date, or tick “Not scheduled yet”.";
    if (date < todayIso()) return "That date has passed. Pick an upcoming one.";
    return null;
  };

  function nextFromCast() {
    const e = { role: roleErr(role), company: companyErr(company) };
    setErrors(e);
    if (!e.role && !e.company) setStep(2);
  }

  async function nextFromDate() {
    if (saving) return;
    const e = dateErr();
    setErrors({ date: e });
    if (e) return;
    setSaving(true);
    const res = await saveJobDetails(jobId, { role, company, interviewDate: notScheduled ? null : date });
    setSaving(false);
    if (!res.ok) {
      toast(res.message, "error");
      return;
    }
    setStep(3);
  }

  async function goToOverview() {
    if (finishing) return;
    setFinishing(true);
    const res = await finishOnboarding(jobId);
    if (!res.ok) {
      setFinishing(false);
      toast(res.message, "error");
      return;
    }
    flashToast("Your prep kit is ready. Lights, camera…");
    router.replace(`/app/jobs/${jobId}/overview`);
  }

  const finished = TASKS.filter((t) => tasks[t.key] === "done" || tasks[t.key] === "skipped").length;
  const allDone = finished === TASKS.length;
  const pct = Math.round((finished / TASKS.length) * 100);
  const skippedAny = tasks.cv === "skipped" || tasks.resume === "skipped";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <ol className="mb-8 flex items-center justify-center gap-2" aria-label="Setup progress">
        {[1, 2, 3].map((n) => (
          <li key={n} className="flex items-center gap-2">
            <span
              aria-current={n === step ? "step" : undefined}
              className={cn(
                "grid size-9 place-items-center rounded-full border-2 border-black font-display text-lg",
                n < step ? "bg-lime text-on-accent" : n === step ? "bg-pink text-on-accent" : "bg-card-3 text-muted",
              )}
            >
              {n < step ? <Icon name="check" /> : n}
              <span className="sr-only">Step {n}{n < step ? " (done)" : ""}</span>
            </span>
            {n < 3 && <span className={cn("h-0.5 w-10 sm:w-16", n < step ? "bg-lime" : "bg-line")} aria-hidden />}
          </li>
        ))}
      </ol>

      <div className="rounded-ticket border-2 border-black bg-card p-6 shadow-[var(--shadow-ticket)] sm:p-10">
        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              nextFromCast();
            }}
            noValidate
          >
            <Chip tone="pink">Scene 1 of 3</Chip>
            <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-5xl leading-none text-fg-strong uppercase outline-none">
              Confirm the cast
            </h1>
            <p className="mt-2 text-muted">We took a first guess from your job description and website. Fix anything that&apos;s off.</p>
            <div className="mt-8 space-y-5">
              <Input
                label="Role title"
                value={role}
                placeholder="e.g. Product Analyst"
                onChange={(e) => {
                  setRole(e.target.value);
                  if (errors.role) setErrors((x) => ({ ...x, role: null }));
                }}
                onBlur={() => setErrors((x) => ({ ...x, role: roleErr(role) }))}
                error={errors.role}
                maxLength={80}
              />
              <Input
                label="Company name"
                value={company}
                placeholder="e.g. Paisa Labs"
                onChange={(e) => {
                  setCompany(e.target.value);
                  if (errors.company) setErrors((x) => ({ ...x, company: null }));
                }}
                onBlur={() => setErrors((x) => ({ ...x, company: companyErr(company) }))}
                error={errors.company}
                maxLength={80}
              />
            </div>
            <div className="mt-8 flex justify-end">
              <Button type="submit" iconRight="arrow_forward">
                That&apos;s the cast
              </Button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void nextFromDate();
            }}
            noValidate
          >
            <Chip tone="gold">Scene 2 of 3</Chip>
            <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-5xl leading-none text-fg-strong uppercase outline-none">
              When&apos;s the premiere?
            </h1>
            <p className="mt-2 text-muted">Your interview date sets the countdown. You can change it later.</p>
            <div className="mt-8 space-y-5">
              <Input
                label="Interview date"
                type="date"
                min={todayIso()}
                value={date}
                disabled={notScheduled}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors({ date: null });
                }}
                onBlur={() => date && setErrors({ date: dateErr() })}
                error={errors.date}
                className="[color-scheme:dark]"
              />
              <Checkbox
                checked={notScheduled}
                onChange={(v) => {
                  setNotScheduled(v);
                  setErrors({ date: null });
                }}
              >
                Not scheduled yet
              </Checkbox>
              {!notScheduled && premiereLabel(date || null) && (
                <Sticker tone="gold" rotate={-2}>
                  ★ {premiereLabel(date)}
                </Sticker>
              )}
            </div>
            <div className="mt-8 flex justify-between gap-3">
              <Button variant="ghost" icon="arrow_back" onClick={() => setStep(1)} disabled={saving}>
                Back
              </Button>
              <Button type="submit" iconRight="arrow_forward" loading={saving}>
                Build my prep
              </Button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div>
            <Chip tone="lime">Scene 3 of 3</Chip>
            <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-5xl leading-none text-fg-strong uppercase outline-none">
              {allDone ? "That's a wrap." : "Building your prep"}
            </h1>
            <p className="mt-2 text-muted">
              {role} at {company} · {cvLabel}
            </p>
            <div
              className="mt-8 h-4 overflow-hidden rounded-full border-2 border-black bg-card-3"
              role="progressbar"
              aria-label="Prep progress"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full bg-lime transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <ul className="mt-6 space-y-3" aria-live="polite">
              {TASKS.map((t) => {
                const state = tasks[t.key];
                const status = {
                  done: "Done ✓",
                  running: t.key === "resume" ? "Editing… up to a minute" : "Working…",
                  failed: "Needs you",
                  skipped: "Later",
                  waiting: "Queued",
                }[state];
                return (
                  <li
                    key={t.key}
                    data-testid={`task-${t.key}`}
                    data-state={state}
                    className={cn(
                      "rounded-field border-2 p-4 transition-colors",
                      {
                        done: "border-lime bg-lime/10",
                        failed: "border-pink bg-pink/10",
                        running: "border-line bg-card-2",
                        skipped: "border-line",
                        waiting: "border-line/50 opacity-60",
                      }[state],
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {state === "done" ? (
                        <Icon name="check_circle" fill className="text-2xl text-lime" />
                      ) : state === "running" ? (
                        <Icon name="progress_activity" className="animate-spin text-2xl text-gold" />
                      ) : state === "failed" ? (
                        <Icon name="error" fill className="text-2xl text-pink" />
                      ) : state === "skipped" ? (
                        <Icon name="schedule" className="text-2xl text-muted" />
                      ) : (
                        <Icon name="radio_button_unchecked" className="text-2xl text-muted" />
                      )}
                      <span className="flex-1 font-semibold">
                        {t.label}
                        {t.preview && (
                          <Chip tone="dark" className="ml-2 align-middle">
                            Preview
                          </Chip>
                        )}
                      </span>
                      <span className="text-right font-mono text-[11px] font-bold text-muted uppercase">{status}</span>
                    </div>
                    {state === "failed" && failure?.key === t.key && (
                      <div className="mt-3 border-t border-pink/40 pt-3">
                        <p className="text-sm" role="alert">
                          {failure.message}
                        </p>
                        <div className="mt-3 flex flex-wrap items-start gap-3">
                          {t.key === "cv" ? (
                            <ReplaceCv jobId={jobId} onReplaced={() => void build("cv")} />
                          ) : (
                            <Button icon="refresh" onClick={() => void build("resume")}>
                              Try again
                            </Button>
                          )}
                          <Button variant="ghost" onClick={() => skip(t.key)}>
                            Continue anyway
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-muted">
              Your CV and résumé edit are real. Company research and likely questions are previews for now: the real ones arrive in the next update.
              {skippedAny && " You can finish your résumé any time on the Résumé page."}
            </p>
            <div className="mt-8 flex justify-end">
              <Button onClick={goToOverview} disabled={!allDone} loading={finishing} iconRight="arrow_forward" size="lg">
                Go to my prep
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
