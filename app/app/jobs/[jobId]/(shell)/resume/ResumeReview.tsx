"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { saveResumeChoices } from "@/app/actions/resume";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { StatStub } from "@/components/ui/TicketCard";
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
  sections: Section[];
  keywords: Keyword[];
  changes: Change[];
  missing: MissingSkill[];
  initialChoices: Choices;
  seniorityFit: number | null;
  audit: { linesChecked: number; discarded: number };
};

/** Shows "[NUMBER]" as a visible blank (or the user's answer). */
function AfterText({ change, choices }: { change: Change; choices: Choices }) {
  if (!change.needsNumber) return <>{change.after}</>;
  const answer = validAnswer(choices.answers[change.id]) ? filledAfter(change, choices) : null;
  if (answer) return <>{answer}</>;
  const [a, b] = change.after.split(NUMBER_BLANK);
  return (
    <>
      {a}
      <span className="rounded bg-gold px-1.5 font-mono text-xs font-bold text-on-accent">your number</span>
      {b}
    </>
  );
}

function NumberQuestion({ change, value, onSave }: { change: Change; value: string | undefined; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState(value ?? "");
  const [error, setError] = useState<string | null>(null);
  const check = (v: string) => (validAnswer(v) ? null : "Add a number, like 15% or 3 weeks (up to 24 characters).");
  const saved = validAnswer(value) && value === draft.trim();
  return (
    <form
      className="mt-4 rounded-field border-2 border-black bg-gold p-4 text-on-accent"
      onSubmit={(e) => {
        e.preventDefault();
        const err = check(draft);
        setError(err);
        if (!err) onSave(draft.trim());
      }}
      noValidate
    >
      <p className="font-pop text-[11px] font-bold tracking-widest uppercase">Question from the editor</p>
      <p className="mt-1 font-semibold">{change.needsNumber}</p>
      <p className="text-xs">We won&apos;t guess a number. Add the real one and we&apos;ll put it in.</p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <Input
          label="Your number"
          tone="paper"
          wrapperClassName="w-full max-w-60"
          value={draft}
          maxLength={24}
          placeholder="e.g. 15%"
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError(null);
          }}
          onBlur={() => draft.trim() && setError(check(draft))}
          error={error}
        />
        <Button type="submit" variant="dark" size="md" icon={saved ? "check" : undefined}>
          {saved ? "Saved" : "Save number"}
        </Button>
      </div>
    </form>
  );
}

export function ResumeReview({ jobId, sections, keywords, changes, missing, initialChoices, seniorityFit, audit }: Props) {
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
      if (res.ok) setSaveState("saved");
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

  const stats = [
    { label: "ATS match", before: scores.atsBefore, after: scores.atsAfter, unit: "/100", tone: "lime" as const, note: scores.atsAfter >= 75 ? "Clears a typical shortlist bar" : "Accept changes and confirm skills to lift it", id: "ats" },
    { label: "Keyword coverage", before: scores.keywordsBefore, after: scores.keywordsAfter, unit: "%", tone: "sky" as const, note: `${scores.keywordsFoundAfter} of ${scores.keywordsTotal} JD keywords covered`, id: "keywords" },
    { label: "Impact", before: scores.impactBefore, after: scores.impactAfter, unit: "/10", tone: "gold" as const, note: "Lines that show a result or a number", id: "impact" },
  ];

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatStub
            key={s.label}
            label={s.label}
            tone={s.tone}
            value={
              <span data-testid={`stat-${s.id}`}>
                <span className="text-on-paper-muted">{s.before}</span> → {s.after}
                <span className="text-base">{s.unit}</span>
              </span>
            }
            sub={s.note}
          />
        ))}
        <StatStub
          label="Seniority fit"
          tone="violet"
          value={
            <span data-testid="stat-seniority">
              {seniorityFit ?? "–"}
              <span className="text-base">/10</span>
            </span>
          }
          sub="How your level matches the role"
        />
      </div>

      <section aria-labelledby="ghost" className="mt-10">
        <h2 id="ghost" className="font-display text-3xl text-fg-strong uppercase">
          Ghost check: skills the job wants
        </h2>
        <p className="mt-1 text-sm text-muted">Tell us honestly. We only add a skill to your CV if you have it.</p>
        {missing.length === 0 ? (
          <p className="mt-4 rounded-card border border-line bg-card p-5 text-sm">
            <Icon name="check_circle" fill className="mr-1 align-middle text-lime" /> Your CV already shows every key skill we found in the job description.
          </p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {missing.map((m) => {
              const v = choices.skills[m.skill];
              return (
                <li key={m.skill} className="flex flex-col rounded-card border border-line bg-card p-5" data-testid="skill-card">
                  <Chip tone={m.importance === "must" ? "pink" : "dark"}>{m.importance === "must" ? "Must-have" : "Nice-to-have"}</Chip>
                  <p className="mt-3 font-pop text-sm font-bold uppercase">{m.skill}</p>
                  <p className="mt-1 flex-1 text-sm text-muted">{m.why || "Mentioned in the job description."}</p>
                  <div className="mt-4 flex gap-2" role="group" aria-label={`Do you have ${m.skill}?`}>
                    <Button size="sm" variant={v === "have" ? "lime" : "ghost"} aria-pressed={v === "have"} onClick={() => setSkill(m.skill, "have")}>
                      I have this
                    </Button>
                    <Button size="sm" variant={v === "dont" ? "paper" : "ghost"} aria-pressed={v === "dont"} onClick={() => setSkill(m.skill, "dont")}>
                      I don&apos;t
                    </Button>
                  </div>
                  {v === "have" && <p className="mt-2 text-xs text-lime">Added to your Skills section.</p>}
                  {v === "dont" && <p className="mt-2 text-xs text-muted">Fine. We&apos;ll leave it out. Be ready to say how you&apos;d learn it.</p>}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="changes" className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="changes" className="font-display text-3xl text-fg-strong uppercase">
            The edit: proposed changes
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-xs font-bold text-muted uppercase" aria-live="polite" data-testid="accepted-count">
              {acceptedNow.length} of {changes.length} accepted
            </p>
            {changes.length > 0 && (
              <Button size="sm" variant="dark" icon="done_all" onClick={acceptAll}>
                Accept all
              </Button>
            )}
          </div>
        </div>
        {changes.length === 0 ? (
          <p className="mt-4 rounded-card border border-line bg-card p-5 text-sm">
            No line changes this time: we couldn&apos;t suggest an edit that only uses facts from your CV. Your skill checks above still count.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {changes.map((c, i) => {
              const isAccepted = acceptedIds.has(c.id);
              const isRejected = choices.rejected.includes(c.id);
              const blocked = blockedReason(c, choices);
              return (
                <li
                  key={c.id}
                  data-testid="change-card"
                  className={cn("rounded-card border-2 bg-card p-5 transition-colors", isAccepted ? "border-lime" : isRejected ? "border-line opacity-70" : "border-line")}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-muted">#{String(i + 1).padStart(2, "0")}</span>
                    <Chip tone="violet">{c.kind}</Chip>
                    <span className="text-xs text-muted">{c.section}</span>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="font-mono text-[10px] font-bold tracking-widest text-muted uppercase">Take 01 · your line</p>
                      <p className="mt-1 text-sm text-muted line-through decoration-pink/70">{c.before}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] font-bold tracking-widest text-lime uppercase">Take 02 · tailored</p>
                      <p className="mt-1 text-sm text-fg-strong">
                        <AfterText change={c} choices={choices} />
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-xs text-muted">
                    <Icon name="info" className="text-[16px]" /> {c.reason}
                  </p>
                  {c.keywords.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Keywords added">
                      {c.keywords.map((k) => (
                        <Chip key={k}>{k}</Chip>
                      ))}
                    </div>
                  )}
                  {c.needsNumber && !isRejected && (
                    <NumberQuestion change={c} value={choices.answers[c.id]} onSave={(v) => setChoices((x) => ({ ...x, answers: { ...x.answers, [c.id]: v } }))} />
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={isAccepted ? "lime" : "ghost"}
                      icon="check"
                      aria-pressed={isAccepted}
                      disabled={!!blocked && !isAccepted}
                      aria-describedby={blocked ? `${c.id}-blocked` : undefined}
                      onClick={() => accept(c.id)}
                    >
                      {isAccepted ? "Accepted" : "Accept"}
                    </Button>
                    <Button size="sm" variant="ghost" icon="close" aria-pressed={isRejected} onClick={() => reject(c.id)}>
                      {isRejected ? "Kept my line" : "Keep my line"}
                    </Button>
                    {blocked && !isRejected && (
                      <span id={`${c.id}-blocked`} className="text-xs font-semibold text-gold">
                        {blocked}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="preview" className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="preview" className="font-display text-3xl text-fg-strong uppercase">
            The final cut
          </h2>
          <p className="text-xs text-muted" aria-live="polite">
            {saveState === "saving" ? "Saving…" : saveState === "saved" ? "All changes saved" : saveState === "error" ? "Not saved yet" : "Preview updates as you choose"}
          </p>
        </div>
        <article
          aria-label="Résumé preview"
          data-testid="resume-preview"
          className="mt-4 max-h-[640px] overflow-y-auto rounded-card bg-white p-6 font-sans text-sm leading-relaxed text-neutral-900 shadow-[var(--shadow-ticket)] sm:p-10"
        >
          {final.map((s, si) => (
            <div key={si} className={s.heading === null ? "text-center" : "mt-5"}>
              {s.heading !== null && <h3 className="border-b border-neutral-400 pb-1 text-xs font-bold tracking-widest uppercase">{s.heading}</h3>}
              {s.blocks.map((b, bi) => {
                const changed = changedBlocks.has(b.id) || b.id === "skills-added";
                const cls = cn(s.heading === null && bi === 0 && "text-xl font-bold", changed && "bg-lime/30", "mt-1");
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
        <p className="mt-2 text-xs text-muted">Highlighted lines are your accepted changes. The download uses a plain, single-column layout that ATS software reads well.</p>
      </section>

      <section aria-labelledby="export" className="mt-8 flex flex-wrap items-center gap-3 rounded-card border border-line bg-card p-5">
        <h2 id="export" className="sr-only">
          Download
        </h2>
        <a href={`/app/jobs/${jobId}/resume-export/pdf`} download onClick={download} className={buttonClasses("lime", "md")}>
          <Icon name="picture_as_pdf" />
          <span>Download PDF</span>
        </a>
        <a href={`/app/jobs/${jobId}/resume-export/docx`} download onClick={download} className={buttonClasses("dark", "md")}>
          <Icon name="article" />
          <span>Download DOCX</span>
        </a>
        <p className="text-sm text-muted">Includes {acceptedNow.length} accepted change{acceptedNow.length === 1 ? "" : "s"} and any skills you confirmed.</p>
      </section>

      <section aria-label="Audit slip" className="mt-10 max-w-md rounded-card bg-paper p-5 font-mono text-sm text-on-paper" data-testid="audit-slip">
        <p className="text-[10px] font-bold tracking-widest text-on-paper-muted uppercase">Audit slip</p>
        <dl className="mt-2 space-y-1">
          {[
            ["JD keywords found", String(keywords.length)],
            ["CV lines checked", String(audit.linesChecked)],
            ["Suggestions dropped (not in your CV)", String(audit.discarded)],
            ["Invented claims", "0"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt>{k}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
