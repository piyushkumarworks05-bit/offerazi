"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { saveResumeChoices } from "@/app/actions/resume";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { fieldClasses } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import {
  NUMBER_BLANK,
  blockedReason,
  buildFinal,
  computeScores,
  effectiveAccepted,
  filledAfter,
  validAnswer,
  type Change,
  type Choices,
  type Keyword,
  type MissingSkill,
  type Section,
  type SkillChoice,
} from "@/lib/resume-core";

type Props = {
  jobId: string;
  company: string;
  role: string;
  sections: Section[];
  keywords: Keyword[];
  changes: Change[];
  missing: MissingSkill[];
  initialChoices: Choices;
  seniorityFit: number | null;
  audit: { linesChecked: number; discarded: number };
};

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Underlines the job's keywords inside a suggested line. */
function Highlight({ text, words }: { text: string; words: string[] }) {
  const list = words.filter((w) => w.trim().length > 1);
  if (!list.length) return <>{text}</>;
  const re = new RegExp(`(${list.map(escapeRe).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="font-semibold text-fg-strong underline decoration-action decoration-2 underline-offset-4">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** Shows "[NUMBER]" as a visible blank (or the user's answer). */
function AfterText({ change, choices }: { change: Change; choices: Choices }) {
  if (!change.needsNumber) return <Highlight text={change.after} words={change.keywords} />;
  const answer = validAnswer(choices.answers[change.id]) ? filledAfter(change, choices) : null;
  if (answer) return <Highlight text={answer} words={change.keywords} />;
  const [a, b] = change.after.split(NUMBER_BLANK);
  return (
    <>
      <Highlight text={a} words={change.keywords} />
      <span className="rounded bg-gold px-1.5 py-0.5 font-semibold text-on-accent">your number</span>
      <Highlight text={b ?? ""} words={change.keywords} />
    </>
  );
}

/** Asks for the real number a suggested line needs. We never invent one. */
function NumberQuestion({ change, value, onSave }: { change: Change; value: string | undefined; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState(value ?? "");
  const [error, setError] = useState<string | null>(null);
  const check = (v: string) => (validAnswer(v) ? null : "Add a number, like 15% or 3 weeks (up to 24 characters).");
  const saved = validAnswer(value) && value === draft.trim();
  const inputId = `${change.id}-number`;
  return (
    <form
      noValidate
      className="flex flex-col gap-2 rounded-field border border-line bg-card-2 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const err = check(draft);
        setError(err);
        if (!err) onSave(draft.trim());
      }}
    >
      <p className="text-body font-semibold text-fg-strong">{change.needsNumber}</p>
      <p className="text-caption text-muted">Give the real number. We never make one up.</p>
      <label htmlFor={inputId} className="mt-1 text-caption font-semibold text-fg-strong">
        Your number
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          className={cn(fieldClasses("dark", !!error), "h-control-md sm:max-w-[220px]")}
          placeholder="e.g. 15%"
          type="text"
          value={draft}
          maxLength={24}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-err` : undefined}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError(null);
          }}
          onBlur={() => draft.trim() && setError(check(draft))}
        />
        <Button type="submit" variant="secondary" icon={saved ? "check" : undefined}>
          {saved ? "Number added" : "Add number"}
        </Button>
      </div>
      {error && (
        <p id={`${inputId}-err`} role="alert" className="text-caption font-semibold text-danger">
          {error}
        </p>
      )}
    </form>
  );
}

export function ResumeReview({ jobId, company, role, sections, keywords, changes, missing, initialChoices, seniorityFit, audit }: Props) {
  const toast = useToast();
  const [choices, setChoicesRaw] = useState<Choices>(initialChoices);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const first = useRef(true);
  const latest = useRef(choices);
  const timer = useRef<number | null>(null);
  const inflight = useRef<Promise<void> | null>(null);
  const dirty = useRef(false);

  const save = useCallback(async () => {
    if (inflight.current) await inflight.current;
    if (!dirty.current) return;
    dirty.current = false;
    setSaveState("saving");
    const p = (async () => {
      const res = await saveResumeChoices(jobId, latest.current);
      // A newer change may be waiting: only claim "saved" when nothing is left to send.
      if (res.ok) setSaveState(dirty.current ? "saving" : "saved");
      else {
        dirty.current = true;
        setSaveState("error");
        toast(res.message, "error");
      }
    })();
    inflight.current = p;
    await p;
    inflight.current = null;
  }, [jobId, toast]);

  useEffect(() => {
    latest.current = choices;
    if (first.current) {
      first.current = false;
      return;
    }
    dirty.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void save(), 500);
  }, [choices, save]);

  /** Every change shows "Saving…" straight away, so the page never claims it saved too early. */
  const setChoices = useCallback((fn: (c: Choices) => Choices) => {
    setChoicesRaw(fn);
    setSaveState("saving");
  }, []);

  // Leaving the page (or closing the tab) sends any change still waiting for the debounce.
  useEffect(() => {
    const send = () => {
      if (!dirty.current) return;
      if (timer.current) window.clearTimeout(timer.current);
      void save();
    };
    window.addEventListener("pagehide", send);
    return () => {
      window.removeEventListener("pagehide", send);
      send();
    };
  }, [save]);

  async function flush() {
    if (timer.current) window.clearTimeout(timer.current);
    await save();
  }

  const scores = useMemo(() => computeScores(sections, keywords, changes, choices, missing), [sections, keywords, changes, choices, missing]);
  const final = useMemo(() => buildFinal(sections, changes, choices, missing), [sections, changes, choices, missing]);
  const acceptedNow = effectiveAccepted(changes, choices);
  const acceptedIds = new Set(acceptedNow.map((c) => c.id));
  const changedBlocks = new Set(acceptedNow.map((c) => c.blockId));
  const remaining = changes.filter((c) => !acceptedIds.has(c.id) && !choices.rejected.includes(c.id)).length;
  const atsBoost = scores.atsAfter - scores.atsBefore;
  const signed = (n: number) => `${n >= 0 ? "+" : ""}${n}`;

  function setSkill(skill: string, v: SkillChoice) {
    setChoices((c) => ({ ...c, skills: { ...c.skills, [skill]: v } }));
  }
  function accept(id: string) {
    setChoices((c) =>
      c.accepted.includes(id) ? { ...c, accepted: c.accepted.filter((x) => x !== id) } : { ...c, accepted: [...c.accepted, id], rejected: c.rejected.filter((x) => x !== id) },
    );
  }
  function reject(id: string) {
    setChoices((c) =>
      c.rejected.includes(id) ? { ...c, rejected: c.rejected.filter((x) => x !== id) } : { ...c, rejected: [...c.rejected, id], accepted: c.accepted.filter((x) => x !== id) },
    );
  }
  function acceptAll() {
    const ready = changes.filter((c) => !choices.rejected.includes(c.id) && blockedReason(c, choices) === null);
    const waiting = changes.filter((c) => !choices.rejected.includes(c.id) && blockedReason(c, choices) !== null).length;
    setChoices((c) => ({ ...c, accepted: [...new Set([...c.accepted, ...ready.map((x) => x.id)])] }));
    toast(waiting ? `Accepted ${ready.length}. ${waiting} still need your answer or a skill check.` : `Accepted all ${ready.length} changes.`, waiting ? "info" : "success");
  }

  async function download(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!dirty.current && !inflight.current) return;
    e.preventDefault();
    const href = e.currentTarget.href;
    await flush();
    window.location.assign(href);
  }

  const seniorityLabel = seniorityFit === null ? "Not rated" : seniorityFit >= 7 ? "Good fit" : "A stretch";
  const saveText = saveState === "saving" ? "Saving…" : saveState === "saved" ? "All changes saved" : saveState === "error" ? "Not saved yet" : "Changes save as you go";

  const stats = [
    {
      id: "ats",
      label: "ATS match",
      body: (
        <>
          <span className="text-muted line-through">{scores.atsBefore}</span> <span className="text-muted">→</span> {scores.atsAfter}
        </>
      ),
      unit: "/100",
      foot: atsBoost ? `${signed(atsBoost)} points from accepted changes` : "Accept changes to lift it",
    },
    {
      id: "keywords",
      label: "Job keywords",
      body: (
        <>
          <span className="text-muted line-through">{scores.keywordsBefore}%</span> <span className="text-muted">→</span> {scores.keywordsAfter}%
        </>
      ),
      unit: "",
      foot: `${scores.keywordsFoundAfter} of ${scores.keywordsTotal} keywords in your resume`,
    },
    {
      id: "impact",
      label: "Lines with a result",
      body: (
        <>
          <span className="text-muted line-through">{scores.impactBefore}</span> <span className="text-muted">→</span> {scores.impactAfter}
        </>
      ),
      unit: "/10",
      foot: "Lines that show a number or an outcome",
    },
    { id: "seniority", label: "Seniority fit", body: <>{seniorityFit ?? "–"}</>, unit: "/10", foot: `${seniorityLabel} for ${role || "this role"}` },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Four plain numbers: before → after. */}
      <dl className="grid grid-cols-2 overflow-hidden rounded-panel border border-line bg-panel lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.id} className={cn("min-w-0 p-4 sm:p-6", i % 2 === 1 && "border-l border-line", i >= 2 && "max-lg:border-t max-lg:border-line", i === 2 && "lg:border-l lg:border-line")}>
            <dt className="text-caption font-semibold text-muted">{s.label}</dt>
            <dd className="mt-1">
              <span className="font-unbounded text-h2 font-bold text-fg-strong tabular-nums" data-testid={`stat-${s.id}`}>
                {s.body}
                {s.unit && <span className="text-body font-semibold text-muted">{s.unit}</span>}
              </span>
              <span className="mt-1 block text-caption text-muted">{s.foot}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* LEFT: what to change. */}
        <section aria-labelledby="changes" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 id="changes" className="text-h3 text-fg-strong">
                Suggested changes
              </h2>
              <p className="mt-1 text-caption text-muted">
                <span data-testid="accepted-count" aria-live="polite" className="font-semibold text-fg-strong">
                  {acceptedNow.length} of {changes.length} accepted
                </span>{" "}
                · <span aria-live="polite">{saveText}</span>
              </p>
            </div>
            {changes.length > 0 && (
              <Button variant="secondary" size="sm" icon="done_all" onClick={acceptAll} disabled={remaining === 0}>
                Accept all remaining ({remaining})
              </Button>
            )}
          </div>

          {/* Skills the job asks for that the CV doesn't show yet. */}
          {missing.length > 0 && (
            <section aria-labelledby="skills" className="rounded-panel border border-line bg-panel p-6">
              <h3 id="skills" className="text-body-l font-semibold text-fg-strong">
                Skills the job asks for
              </h3>
              <p className="mt-1 text-body text-muted">Your CV doesn&apos;t show these yet. Only add the ones you really have.</p>
              <ul className="mt-4 flex flex-col">
                {missing.map((m) => {
                  const v = choices.skills[m.skill];
                  return (
                    <li key={m.skill} data-testid="skill-card" className="flex flex-col gap-3 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-body font-semibold text-fg-strong [overflow-wrap:anywhere]">
                          {m.skill} <span className="ml-1 text-caption font-normal text-muted">{m.importance === "must" ? "Must-have" : "Nice to have"}</span>
                        </p>
                        <p className="mt-0.5 text-caption text-muted">{m.why || "Mentioned in the job post."}</p>
                        {v === "dont" && <p className="mt-1 text-caption text-fg">Left out. Be ready to say how you&apos;d learn it.</p>}
                      </div>
                      <div role="group" aria-label={`Do you have ${m.skill}?`} className="flex shrink-0 gap-2">
                        {(["have", "dont"] as const).map((k) => (
                          <button
                            key={k}
                            type="button"
                            aria-pressed={v === k}
                            onClick={() => setSkill(m.skill, k)}
                            className={cn(
                              "tap-target inline-flex h-control-sm items-center gap-1 whitespace-nowrap rounded-full px-3 text-caption font-semibold transition-colors duration-fast ease-standard",
                              v === k ? "bg-fg-strong text-bg" : "border border-line text-fg hover:bg-card-2",
                            )}
                          >
                            {v === k && <Icon name="check" className="icon-sm" />}
                            {k === "have" ? "I have this" : <>I don&apos;t</>}
                          </button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {changes.length === 0 && (
            <div className="rounded-panel border border-line bg-panel p-6 text-body text-fg">
              No line changes this time: we couldn&apos;t suggest an edit that only uses facts from your CV. Your skill checks still count.
            </div>
          )}

          {changes.map((c, i) => {
            const isAccepted = acceptedIds.has(c.id);
            const isRejected = choices.rejected.includes(c.id);
            const blocked = blockedReason(c, choices);
            const status = isAccepted
              ? "Accepted"
              : isRejected
                ? "Kept your original"
                : blocked
                  ? "Needs you"
                  : `+${c.keywords.length} keyword${c.keywords.length === 1 ? "" : "s"}`;
            return (
              <article
                key={c.id}
                data-testid="change-card"
                aria-label={`Change ${i + 1}`}
                className={cn("flex flex-col gap-4 rounded-panel border bg-panel p-6", isAccepted ? "border-fg-strong/40" : "border-line")}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 text-caption text-muted">
                    <span className="font-semibold text-fg-strong">Change {i + 1}</span> · {c.kind} · {c.section}
                  </p>
                  <span className={cn("inline-flex items-center gap-1 text-caption font-semibold", isAccepted ? "text-fg-strong" : "text-muted")}>
                    {isAccepted && <Icon name="check_circle" className="icon-sm" />}
                    {status}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-caption font-semibold text-muted">Your line</p>
                    <p className={cn("mt-1 text-body text-muted", !isRejected && "line-through")}>{c.before}</p>
                  </div>
                  <div className={cn(isRejected && "opacity-60")}>
                    <p className="text-caption font-semibold text-muted">Suggested</p>
                    <p className="mt-1 text-body-l text-pretty text-fg">
                      <AfterText change={c} choices={choices} />
                    </p>
                  </div>
                </div>

                {c.needsNumber && !isRejected && (
                  <NumberQuestion change={c} value={choices.answers[c.id]} onSave={(v) => setChoices((x) => ({ ...x, answers: { ...x.answers, [c.id]: v } }))} />
                )}

                <p className="text-caption text-muted">{c.reason}</p>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
                  {blocked && !isRejected && (
                    <p id={`${c.id}-blocked`} className="mr-auto min-w-0 max-w-[320px] text-caption font-semibold text-fg-strong">
                      {blocked}
                    </p>
                  )}
                  <Button variant="ghost" size="sm" aria-pressed={isRejected} onClick={() => reject(c.id)}>
                    {isRejected ? "Rejected" : "Reject"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={isAccepted ? "check_circle" : "check"}
                    aria-pressed={isAccepted}
                    disabled={!!blocked && !isAccepted}
                    aria-describedby={blocked ? `${c.id}-blocked` : undefined}
                    onClick={() => accept(c.id)}
                  >
                    {isAccepted ? "Accepted" : "Accept"}
                  </Button>
                </div>
              </article>
            );
          })}

          {/* How we checked: plain facts, no theatre. */}
          <section aria-labelledby="audit" data-testid="audit-slip" className="rounded-panel border border-line bg-panel p-6">
            <h3 id="audit" className="text-body-l font-semibold text-fg-strong">
              How we checked
            </h3>
            <p className="mt-1 text-body text-muted">
              Every suggestion was checked against your own CV for {role || "this role"} at {company || "this company"}.
            </p>
            <dl className="mt-4 flex flex-col text-body">
              {[
                ["Job keywords found", String(keywords.length)],
                ["CV lines checked", String(audit.linesChecked)],
                ["Suggestions dropped (not in your CV)", String(audit.discarded)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 border-t border-line py-2 first:border-t-0">
                  <dt className="text-fg">{k}</dt>
                  <dd className="font-semibold text-fg-strong tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </section>

        {/* RIGHT: the resume itself, always in view on wide screens. */}
        <section aria-labelledby="preview" className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[88px]">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 id="preview" className="text-h3 text-fg-strong">
                Your tailored resume
              </h2>
              <p className="mt-1 text-caption text-muted">Highlighted lines are changes you accepted.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/app/jobs/${jobId}/resume-export/pdf`} download onClick={download} className={buttonClasses("secondary", "sm")}>
                <Icon name="download" className="icon-sm" />
                Download PDF
              </a>
              <a href={`/app/jobs/${jobId}/resume-export/docx`} download onClick={download} className={buttonClasses("ghost", "sm")}>
                <Icon name="article" className="icon-sm" />
                Download DOCX
              </a>
            </div>
          </div>
          <article
            aria-label="Resume preview"
            data-testid="resume-preview"
            tabIndex={0}
            className="rounded-panel bg-doc p-6 font-sans text-sm leading-relaxed text-neutral-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus sm:p-10 lg:max-h-[max(420px,calc(100dvh-260px))] lg:overflow-y-auto"
          >
            {final.map((s, si) => (
              <div key={si} className={s.heading === null ? "text-center" : "mt-6"}>
                {s.heading !== null && <h3 className="border-b border-neutral-400 pb-1 text-xs font-bold tracking-caps uppercase">{s.heading}</h3>}
                {s.blocks.map((b, bi) => {
                  const changed = changedBlocks.has(b.id) || b.id === "skills-added";
                  const cls = cn(s.heading === null && bi === 0 && "text-xl font-bold", changed && "rounded-sm bg-action/30", "mt-1");
                  return b.bullet ? (
                    <p key={b.id} className={cn(cls, "flex gap-2 pl-1")}>
                      <span aria-hidden>•</span>
                      <span>{b.text}</span>
                    </p>
                  ) : (
                    <p key={b.id} className={cls}>
                      {b.text}
                    </p>
                  );
                })}
              </div>
            ))}
          </article>
        </section>
      </div>
    </div>
  );
}
