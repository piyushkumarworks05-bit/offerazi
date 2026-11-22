"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { sampleResume } from "@/lib/sample";

type Decision = "accepted" | "rejected" | undefined;

export function ResumeReview() {
  const [skills, setSkills] = useState<Record<string, "have" | "dont" | undefined>>({});
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [answer, setAnswer] = useState("");
  const [answered, setAnswered] = useState(false);
  const accepted = Object.values(decisions).filter((d) => d === "accepted").length;
  const total = sampleResume.changes.length;

  return (
    <>
      <section aria-labelledby="ghost" className="mt-10">
        <h2 id="ghost" className="font-display text-3xl text-fg-strong uppercase">
          Ghost check: skills the job wants
        </h2>
        <p className="mt-1 text-sm text-muted">Tell us honestly. We only add a skill to your CV if you have it.</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {sampleResume.missing.map((m) => {
            const v = skills[m.skill];
            return (
              <li key={m.skill} className="flex flex-col rounded-card border border-line bg-card p-5">
                <Chip tone={m.level === "Must-have" ? "pink" : "dark"}>{m.level}</Chip>
                <p className="mt-3 font-pop text-sm font-bold uppercase">{m.skill}</p>
                <p className="mt-1 flex-1 text-sm text-muted">{m.why}</p>
                <div className="mt-4 flex gap-2" role="group" aria-label={`Do you have ${m.skill}?`}>
                  <Button size="sm" variant={v === "have" ? "lime" : "ghost"} aria-pressed={v === "have"} onClick={() => setSkills((s) => ({ ...s, [m.skill]: "have" }))}>
                    I have this
                  </Button>
                  <Button size="sm" variant={v === "dont" ? "paper" : "ghost"} aria-pressed={v === "dont"} onClick={() => setSkills((s) => ({ ...s, [m.skill]: "dont" }))}>
                    I don&apos;t
                  </Button>
                </div>
                {v === "dont" && <p className="mt-2 text-xs text-muted">Fine. We&apos;ll leave it out and prep you to talk about learning it.</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="changes" className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="changes" className="font-display text-3xl text-fg-strong uppercase">
            The edit: proposed changes
          </h2>
          <p className="font-mono text-xs font-bold text-muted uppercase" aria-live="polite" data-testid="accepted-count">
            {accepted} of {total} accepted
          </p>
        </div>
        <ul className="mt-4 space-y-4">
          {sampleResume.changes.map((c) => {
            const d = decisions[c.id];
            return (
              <li
                key={c.id}
                className={cn(
                  "rounded-card border-2 bg-card p-5 transition-colors",
                  d === "accepted" ? "border-lime" : d === "rejected" ? "border-line opacity-70" : "border-line",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone="violet">{c.kind}</Chip>
                  <span className="text-xs text-muted">{c.where}</span>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-widest text-muted uppercase">Take 01 · your line</p>
                    <p className="mt-1 text-sm text-muted line-through decoration-pink/70">{c.before}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-widest text-lime uppercase">Take 02 · tailored</p>
                    <p className="mt-1 text-sm text-fg-strong">{c.after}</p>
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs text-muted">
                  <Icon name="info" className="text-[16px]" /> {c.reason}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.keywords.map((k) => (
                    <Chip key={k}>{k}</Chip>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={d === "accepted" ? "lime" : "ghost"}
                    icon="check"
                    aria-pressed={d === "accepted"}
                    onClick={() => setDecisions((s) => ({ ...s, [c.id]: d === "accepted" ? undefined : "accepted" }))}
                  >
                    {d === "accepted" ? "Accepted" : "Accept"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="close"
                    aria-pressed={d === "rejected"}
                    onClick={() => setDecisions((s) => ({ ...s, [c.id]: d === "rejected" ? undefined : "rejected" }))}
                  >
                    {d === "rejected" ? "Kept my line" : "Keep my line"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="clarify" className="mt-10 rounded-card border-2 border-black bg-gold p-6 text-on-accent shadow-[var(--shadow-pop)]">
        <p className="font-pop text-[11px] font-bold tracking-widest uppercase">One question from the editor</p>
        <h2 id="clarify" className="mt-2 font-display text-3xl uppercase">
          {sampleResume.question.title}
        </h2>
        <p className="mt-1 text-sm">{sampleResume.question.body}</p>
        {answered ? (
          <p className="mt-4 inline-flex items-center gap-2 font-bold" role="status">
            <Icon name="check_circle" fill /> Thanks. In the real version this updates your bullet.
          </p>
        ) : (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim()) setAnswered(true);
            }}
          >
            <Textarea label="Your answer" tone="paper" className="min-h-20" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="e.g. about 12% over 3 months" />
            <Button type="submit" variant="dark" className="self-start" disabled={!answer.trim()}>
              Save answer
            </Button>
          </form>
        )}
      </section>

      <section aria-labelledby="export" className="mt-10 flex flex-wrap items-center gap-3 rounded-card border border-line bg-card p-5">
        <h2 id="export" className="sr-only">
          Export
        </h2>
        <Button variant="ghost" icon="picture_as_pdf" disabled aria-describedby="export-note">
          Download PDF
        </Button>
        <Button variant="ghost" icon="article" disabled aria-describedby="export-note">
          Download DOCX
        </Button>
        <p id="export-note" className="text-sm text-muted">
          Export arrives with your real tailored résumé in the next update.
        </p>
      </section>
    </>
  );
}
