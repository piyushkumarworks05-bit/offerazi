"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { finishOnboarding, saveJobDetails } from "@/app/actions/jobs";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Checkbox, Input } from "@/components/ui/Input";
import { Sticker } from "@/components/ui/Sticker";
import { flashToast, useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { premiereLabel } from "@/lib/steps";

const TASKS = [
  { key: "cv", label: "CV read", ms: 1400 },
  { key: "resume", label: "Résumé tailored", ms: 2200 },
  { key: "company", label: "Company researched", ms: 2000 },
  { key: "questions", label: "Questions found", ms: 1800 },
];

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
}: {
  jobId: string;
  initialRole: string;
  initialCompany: string;
  initialDate: string | null;
  cvLabel: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState(initialRole);
  const [company, setCompany] = useState(initialCompany);
  const [date, setDate] = useState(initialDate ?? "");
  const [notScheduled, setNotScheduled] = useState(false);
  const [errors, setErrors] = useState<{ role?: string | null; company?: string | null; date?: string | null }>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  // Step 3: Milestone 1 simulates each prep job. Each tick appears when its (simulated) job finishes.
  useEffect(() => {
    if (step !== 3 || done >= TASKS.length) return;
    const t = window.setTimeout(() => setDone((d) => d + 1), TASKS[done].ms);
    return () => window.clearTimeout(t);
  }, [step, done]);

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
    setDone(0);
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

  const allDone = done >= TASKS.length;
  const pct = Math.round((done / TASKS.length) * 100);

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
              {TASKS.map((t, i) => {
                const state = i < done ? "done" : i === done ? "running" : "waiting";
                return (
                  <li
                    key={t.key}
                    className={cn(
                      "flex items-center gap-3 rounded-field border-2 p-4 transition-colors",
                      state === "done" ? "border-lime bg-lime/10" : state === "running" ? "border-line bg-card-2" : "border-line/50 opacity-60",
                    )}
                  >
                    {state === "done" ? (
                      <Icon name="check_circle" fill className="text-2xl text-lime" />
                    ) : state === "running" ? (
                      <Icon name="progress_activity" className="animate-spin text-2xl text-gold" />
                    ) : (
                      <Icon name="radio_button_unchecked" className="text-2xl text-muted" />
                    )}
                    <span className="flex-1 font-semibold">{t.label}</span>
                    <span className="font-mono text-[11px] font-bold text-muted uppercase">
                      {state === "done" ? "Done ✓" : state === "running" ? "Working…" : "Queued"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-muted">
              Preview build: these steps are simulated for now. Real résumé tailoring, research and questions arrive in the next releases.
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
