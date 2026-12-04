"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { finishOnboarding, saveJobDetails } from "@/app/actions/jobs";
import { briefCompany } from "@/app/actions/company";
import { writeQuestions } from "@/app/actions/questions";
import { readCv, tailorResume } from "@/app/actions/resume";
import { flashToast, useToast } from "@/components/ui/Toast";
import { SceneBuild } from "./SceneBuild";
import { SceneCast } from "./SceneCast";
import { ScenePremiere } from "./ScenePremiere";
import { todayIso, type Failure, type TaskKey, type TaskState } from "./shared";

// All four scenes run for real: read the CV, tailor the resume, research the company, write the questions.
const ORDER: TaskKey[] = ["cv", "resume", "company", "questions"];
const WAITING: Record<TaskKey, TaskState> = { cv: "waiting", resume: "waiting", company: "waiting", questions: "waiting" };
const RUN = { cv: readCv, resume: tailorResume, company: (id: string) => briefCompany(id), questions: writeQuestions } as const;

export function Onboarding({
  jobId,
  name,
  initialRole,
  initialCompany,
  initialDate,
  cvLabel,
  resumeAtBuild = false,
}: {
  jobId: string;
  name: string;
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
  const [locked, setLocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tasks, setTasks] = useState<Record<TaskKey, TaskState>>(WAITING);
  const [failure, setFailure] = useState<Failure>(null);
  const [finishing, setFinishing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const running = useRef(false);
  const started = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  /** Runs the build from one task onwards. Every scene is a real server step. */
  const build = useCallback(
    async (from: TaskKey) => {
      if (running.current) return;
      running.current = true;
      setFailure(null);
      const mark = (key: TaskKey, state: TaskState) => setTasks((t) => ({ ...t, [key]: state }));
      for (const key of ORDER.slice(ORDER.indexOf(from))) {
        mark(key, "running");
        const res = await RUN[key](jobId);
        if (!res.ok) {
          // A resume run can discover the CV is unreadable; show that on the CV row.
          const failedKey: TaskKey = res.reason === "cv" && key === "resume" ? "cv" : key;
          const message = res.reason === "site" ? `${res.message} Skip this scene and set their website on the Company page.` : res.message;
          mark(key, "waiting");
          mark(failedKey, "failed");
          setFailure({ key: failedKey, message });
          running.current = false;
          return;
        }
        mark(key, "done");
      }
      running.current = false;
    },
    [jobId],
  );

  /** Skip a failed step; the user can finish it any time on its own page. The CV feeds the resume, so both skip. */
  function skip(key: TaskKey) {
    setTasks((t) => ({ ...t, [key]: "skipped", ...(key === "cv" ? { resume: "skipped" as const } : {}) }));
    setFailure(null);
    const after = ORDER[ORDER.indexOf(key === "cv" ? "resume" : key) + 1];
    if (after) void build(after);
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
    if (!date) return "Pick a day, or switch on “Release date TBA”.";
    if (date < todayIso()) return "That date has passed. Pick an upcoming one.";
    return null;
  };

  function nextFromCast() {
    if (locked) return;
    const e = { role: roleErr(role), company: companyErr(company) };
    setErrors(e);
    if (e.role || e.company) return;
    setLocked(true);
    setTimeout(() => {
      setLocked(false);
      setStep(2);
    }, 700);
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

  const finished = ORDER.filter((k) => tasks[k] === "done" || tasks[k] === "skipped").length;
  const allDone = finished === ORDER.length;
  const pct = Math.round((finished / ORDER.length) * 100);
  const skippedAny = ORDER.some((k) => tasks[k] === "skipped");

  if (step === 1) {
    return (
      <SceneCast
        jobId={jobId}
        name={name}
        role={role}
        company={company}
        initialRole={initialRole}
        initialCompany={initialCompany}
        errors={errors}
        locked={locked}
        headingRef={heading}
        onRole={(v) => {
          setRole(v);
          if (errors.role) setErrors((x) => ({ ...x, role: null }));
        }}
        onCompany={(v) => {
          setCompany(v);
          if (errors.company) setErrors((x) => ({ ...x, company: null }));
        }}
        onBlurRole={() => setErrors((x) => ({ ...x, role: roleErr(role) }))}
        onBlurCompany={() => setErrors((x) => ({ ...x, company: companyErr(company) }))}
        onSubmit={nextFromCast}
      />
    );
  }

  if (step === 2) {
    return (
      <ScenePremiere
        name={name}
        company={company}
        date={date}
        notScheduled={notScheduled}
        error={errors.date}
        saving={saving}
        headingRef={heading}
        onDate={(iso) => {
          setDate(iso);
          setNotScheduled(false);
          setErrors({ date: null });
        }}
        onTba={(on) => {
          setNotScheduled(on);
          setErrors({ date: null });
        }}
        onBack={() => setStep(1)}
        onSubmit={() => void nextFromDate()}
      />
    );
  }

  return (
    <SceneBuild
      jobId={jobId}
      name={name}
      role={role}
      company={company}
      date={notScheduled ? null : date || null}
      cvLabel={cvLabel}
      tasks={tasks}
      failure={failure}
      pct={pct}
      allDone={allDone}
      skippedAny={skippedAny}
      finishing={finishing}
      headingRef={heading}
      onRetryCv={() => void build("cv")}
      onRetry={(key) => void build(key)}
      onSkip={skip}
      onFinish={() => void goToOverview()}
    />
  );
}
