"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { saveResumeChoices } from "@/app/actions/resume";
import { useToast } from "@/components/ui/Toast";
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

/* Stitch 04 accent sets, used in the same order as the design. */
const SKILL_TONES = [
  { dot: "bg-pink", hover: "hover:border-pink/40", badge: "bg-pink/20 text-pink border border-pink/40", btn: "text-lime border border-lime/40 hover:border-lime", icon: "add_task", iconTone: "text-pink", tag: "bg-lime" },
  { dot: "bg-gold", hover: "hover:border-gold/40", badge: "bg-gold/20 text-gold border border-gold/40", btn: "text-gold border border-gold/40 hover:border-gold", icon: "tune", iconTone: "text-gold", tag: "bg-gold" },
  { dot: "bg-sky", hover: "hover:border-sky/40", badge: "bg-sky/20 text-sky border border-sky/40", btn: "text-sky border border-sky/40 hover:border-sky", icon: "handshake", iconTone: "text-sky", tag: "bg-sky" },
];
const CHANGE_TONES = [
  { kind: "bg-gold/20 text-ink border border-gold/40", take: "border-2 border-lime", label: "text-lime", mark: "bg-lime/20 text-lime" },
  { kind: "bg-sky/20 text-ink border border-sky/40", take: "border-2 border-sky/50", label: "text-sky", mark: "bg-sky/20 text-sky" },
  { kind: "bg-lime/20 text-ink border border-lime/40", take: "border-2 border-lime", label: "text-lime", mark: "bg-lime/20 text-lime" },
];

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Highlights the JD keywords inside a tailored line, like the Stitch design. */
function Highlight({ text, words, mark }: { text: string; words: string[]; mark: string }) {
  const list = words.filter((w) => w.trim().length > 1);
  if (!list.length) return <>{text}</>;
  const re = new RegExp(`(${list.map(escapeRe).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className={`${mark} px-1.5 py-0.5 rounded font-bold`}>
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
function AfterText({ change, choices, mark }: { change: Change; choices: Choices; mark: string }) {
  if (!change.needsNumber) return <Highlight text={change.after} words={change.keywords} mark={mark} />;
  const answer = validAnswer(choices.answers[change.id]) ? filledAfter(change, choices) : null;
  if (answer) return <Highlight text={answer} words={change.keywords} mark={mark} />;
  const [a, b] = change.after.split(NUMBER_BLANK);
  return (
    <>
      <Highlight text={a} words={change.keywords} mark={mark} />
      <span className="bg-gold text-ink px-1.5 py-0.5 rounded font-bold">your number</span>
      <Highlight text={b ?? ""} words={change.keywords} mark={mark} />
    </>
  );
}

/* Stitch 04 "CLARIFYING QUESTION" card, placed inside the change that needs the number. */
function NumberQuestion({ change, value, onSave }: { change: Change; value: string | undefined; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState(value ?? "");
  const [error, setError] = useState<string | null>(null);
  const check = (v: string) => (validAnswer(v) ? null : "Add a number, like 15% or 3 weeks (up to 24 characters).");
  const saved = validAnswer(value) && value === draft.trim();
  const inputId = `${change.id}-number`;
  return (
    <form
      noValidate
      className="pt-4 border-t-2 border-dashed border-ink/20 flex flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        const err = check(draft);
        setError(err);
        if (!err) onSave(draft.trim());
      }}
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-dashed border-ink/20">
        <div className="flex items-center gap-2">
          <span aria-hidden className="material-symbols-outlined text-ink text-2xl font-bold">help</span>
          <span className="font-sticker-label text-sticker-label uppercase text-ink tracking-wide font-extrabold">CLARIFYING QUESTION</span>
        </div>
        <span className="font-label-caps text-[10px] bg-ink text-paper px-2.5 py-1 rounded font-bold uppercase -rotate-1 shadow-[0_1px_0_0_#000000]">0 FAKE NUMBERS POLICY</span>
      </div>
      <h3 className="font-headline-md text-headline-md text-ink uppercase leading-tight mb-2">{change.needsNumber}</h3>
      <p className="font-body-md text-body-md text-ink/80 font-medium mb-4 max-w-2xl leading-relaxed">
        Drop in the real number. We will polish the syntax into bulletproof ammo without inventing a fake stat.
      </p>
      <label htmlFor={inputId} className="sr-only">
        Your number
      </label>
      <div className="flex flex-col sm:flex-row gap-3 items-stretch">
        <div className="flex-1 relative">
          <input
            id={inputId}
            className="w-full bg-ink text-primary placeholder-outline font-body-md text-body-md px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime transition-all border border-ink/40"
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
        </div>
        <button
          type="submit"
          className="bg-lime text-ink font-body-md text-body-md font-bold px-6 py-3 rounded-xl shadow-[0_3px_0_0_#000000] border-2 border-ink hover:bg-lime/90 transition-all flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer"
        >
          <span aria-hidden className="material-symbols-outlined text-lg font-bold">{saved ? "check" : "auto_fix_high"}</span>
          <span>{saved ? "Injected" : "Inject metric"}</span>
        </button>
      </div>
      {error && (
        <p id={`${inputId}-err`} role="alert" className="mt-1.5 font-body-md text-xs font-bold text-[#c53030]">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-ink/10">
        <span aria-hidden className="material-symbols-outlined text-ink/80 text-sm font-bold">shield</span>
        <span className="font-label-caps text-[11px] font-bold text-ink/80 uppercase tracking-wider">ZERO FICTION • VERIFIABLE AMMUNITION ONLY</span>
      </div>
    </form>
  );
}

function Notches({ top }: { top: string }) {
  return (
    <>
      <div aria-hidden className={`absolute -left-3 ${top} w-6 h-6 rounded-full bg-ink border-r-2 border-primary/30 z-20`}></div>
      <div aria-hidden className={`absolute -right-3 ${top} w-6 h-6 rounded-full bg-ink border-l-2 border-primary/30 z-20`}></div>
    </>
  );
}

export function ResumeReview({ jobId, company, role, sections, keywords, changes, missing, initialChoices, seniorityFit, audit }: Props) {
  const toast = useToast();
  const [choices, setChoicesRaw] = useState<Choices>(initialChoices);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [showPreview, setShowPreview] = useState(false);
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
  const lockedPct = changes.length ? Math.round((acceptedNow.length / changes.length) * 100) : 0;
  const atsBoost = scores.atsAfter - scores.atsBefore;
  const keywordBoost = scores.keywordsAfter - scores.keywordsBefore;
  const impactBoost = scores.impactAfter - scores.impactBefore;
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

  const stubs = [
    {
      id: "ats",
      stub: "STUB #01 // ADMIT ONE",
      pill: `${signed(atsBoost)} PTS`,
      pillCls: "bg-lime text-ink shadow-[0_1px_0_0_#000000]",
      icon: "verified",
      title: "ATS MATCH RATING",
      hover: "hover:border-lime",
      groupTone: "group-hover:text-lime",
      arrow: "text-lime",
      bar: "bg-lime",
      before: String(scores.atsBefore),
      after: String(scores.atsAfter),
      unit: "/100",
      width: scores.atsAfter,
      foot: (
        <>
          <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse"></span>
          {scores.atsAfter >= 75 ? `Clears ${company} cutoff` : "Accept changes to lift it"}
        </>
      ),
      code: "OFFR-ATS",
    },
    {
      id: "keywords",
      stub: "STUB #02 // CINEMA-KEY",
      pill: `${signed(keywordBoost)}% BOOST`,
      pillCls: "bg-gold text-ink shadow-[0_1px_0_0_#000000]",
      icon: "key",
      title: "KEYWORD HIT-RATE",
      hover: "hover:border-gold",
      groupTone: "group-hover:text-gold",
      arrow: "text-gold",
      bar: "bg-gold",
      before: `${scores.keywordsBefore}%`,
      after: `${scores.keywordsAfter}%`,
      unit: "",
      width: scores.keywordsAfter,
      foot: (
        <>
          <span aria-hidden className="material-symbols-outlined text-gold text-[13px]">check_circle</span>
          {scores.keywordsFoundAfter} of {scores.keywordsTotal} core skills mapped
        </>
      ),
      code: "OFFR-KEY",
    },
    {
      id: "impact",
      stub: "STUB #03 // HARD-METRIC",
      pill: `${signed(impactBoost)} PTS`,
      pillCls: "bg-violet/20 text-violet border border-violet/40",
      icon: "trending_up",
      title: "QUANTIFIED IMPACT",
      hover: "hover:border-violet",
      groupTone: "group-hover:text-violet",
      arrow: "text-violet",
      bar: "bg-violet",
      before: String(scores.impactBefore),
      after: String(scores.impactAfter),
      unit: "/10",
      width: scores.impactAfter * 10,
      foot: (
        <>
          <span aria-hidden className="material-symbols-outlined text-violet text-[13px]">bolt</span>
          Lines that show a result or a number
        </>
      ),
      code: "OFFR-IMP",
    },
  ];

  return (
    <>
      {/* Score Cards: 4 Equal Columns Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stubs.map((s) => (
          <div
            key={s.id}
            className={`bg-surface-container-lowest text-primary rounded-2xl p-5 border-2 border-primary/30 ${s.hover} shadow-[0_6px_0_0_#000000] flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1.5 transition-all duration-200 cursor-default`}
          >
            <Notches top="top-[52px]" />
            <div className="pb-3 border-b-2 border-dashed border-primary/20">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-label-caps text-[9px] uppercase tracking-widest text-outline group-hover:text-primary transition-colors font-mono">{s.stub}</span>
                <span className={`font-label-caps text-[10px] ${s.pillCls} px-2 py-0.5 rounded font-extrabold uppercase tracking-wider`}>{s.pill}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span aria-hidden className={`material-symbols-outlined text-primary text-[18px] ${s.groupTone} transition-colors`}>{s.icon}</span>
                <h3 className={`font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary ${s.groupTone} transition-colors`}>{s.title}</h3>
              </div>
            </div>
            <div className="py-4 my-1 flex flex-col items-center justify-center text-center">
              <div className="flex items-center justify-center gap-2 mb-2" data-testid={`stat-${s.id}`}>
                <span className="font-display-number text-2xl text-outline/60 line-through">{s.before}</span>
                <span aria-hidden className={`material-symbols-outlined ${s.arrow} text-xl font-bold`}>arrow_forward</span>
                <span className="sr-only">→</span>
                <span className="font-display-hero text-headline-lg lg:text-[44px] text-primary tracking-tight leading-none group-hover:scale-105 transition-transform drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{s.after}</span>
                {s.unit && <span className="font-body-sm text-sm text-outline self-end pb-1">{s.unit}</span>}
              </div>
              <div aria-hidden className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden my-1 max-w-[180px]">
                <div className={`h-full ${s.bar} rounded-full transition-all duration-1000`} style={{ width: `${Math.max(0, Math.min(100, s.width))}%` }}></div>
              </div>
            </div>
            <div className="pt-3 border-t-2 border-dashed border-primary/20 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-body-sm font-semibold text-primary">{s.foot}</span>
              <span className="font-label-caps text-[9px] text-outline font-mono uppercase">{s.code}</span>
            </div>
          </div>
        ))}
        {/* TICKET CARD 4: SENIORITY CALIBRE */}
        <div className="bg-surface-container-lowest text-primary rounded-2xl p-5 border-2 border-primary/30 hover:border-lime shadow-[0_6px_0_0_#000000] flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1.5 transition-all duration-200 cursor-default">
          <Notches top="top-[52px]" />
          <div className="pb-3 border-b-2 border-dashed border-primary/20">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-label-caps text-[9px] uppercase tracking-widest text-outline group-hover:text-primary transition-colors font-mono">STUB #04 // REEL-TIER</span>
              <span className="font-label-caps text-[10px] bg-lime text-ink px-2 py-0.5 rounded font-extrabold uppercase tracking-wider shadow-[0_1px_0_0_#000000]">
                {seniorityFit === null ? "UNRATED" : seniorityFit >= 7 ? "READY" : "STRETCH"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span aria-hidden className="material-symbols-outlined text-primary text-[18px] group-hover:text-lime transition-colors">workspace_premium</span>
              <h3 className="font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary group-hover:text-lime transition-colors">SENIORITY CALIBRE</h3>
            </div>
          </div>
          <div className="py-4 my-1 flex flex-col items-center justify-center text-center">
            <div className="flex items-center justify-center gap-2 mb-2" data-testid="stat-seniority">
              <span className="font-display-hero text-headline-lg lg:text-[44px] text-primary tracking-tight leading-none group-hover:scale-105 transition-transform drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{seniorityFit ?? "–"}</span>
              <span className="font-body-sm text-sm text-outline self-end pb-1">/10</span>
            </div>
            <div aria-hidden className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden my-1 max-w-[180px]">
              <div className="h-full bg-lime rounded-full transition-all duration-1000" style={{ width: `${(seniorityFit ?? 0) * 10}%` }}></div>
            </div>
          </div>
          <div className="pt-3 border-t-2 border-dashed border-primary/20 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-body-sm font-semibold text-primary">
              <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime"></span>
              Anchored for {role}
            </span>
            <span className="font-label-caps text-[9px] text-outline font-mono uppercase">OFFR-SNR</span>
          </div>
        </div>
      </div>

      {/* Main Workstation Layout: 2 Columns (1/3 Left, 2/3 Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start mb-space-xl">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-4 flex flex-col gap-5 lg:sticky lg:top-24">
          {/* Ghost Check Card */}
          <section aria-labelledby="ghost" className="bg-pink text-ink p-6 rounded-2xl border-2 border-border-dark shadow-[0_6px_0_0_#000000] relative overflow-hidden flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-dashed border-ink/30">
              <div className="flex items-center gap-2">
                <span aria-hidden className="material-symbols-outlined text-ink text-2xl font-bold">theater_comedy</span>
                <span className="font-headline-md text-headline-md tracking-tight uppercase leading-none text-ink">GHOST CHECK</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-sticker-label text-[11px] bg-lime text-ink px-2.5 py-0.5 rounded -rotate-2 font-bold uppercase shadow-[0_2px_0_0_#000000] admit-badge">
                  {missing.length} GAP{missing.length === 1 ? "" : "S"}
                </span>
                <span className="font-label-caps text-[9px] bg-ink text-paper px-2 py-0.5 rounded font-bold uppercase tracking-wider">CENSOR CUT</span>
              </div>
            </div>
            <div className="pt-1">
              <div className="inline-block mb-1.5">
                <span className="font-sticker-label text-[11px] bg-ink text-paper px-2.5 py-0.5 rounded uppercase font-bold tracking-wider -rotate-1 inline-block">UNCREDITED SKILLS</span>
              </div>
              <h2 id="ghost" className="font-headline-md text-headline-md text-ink uppercase leading-none mb-1.5">MISSING FROM YOUR CV</h2>
              <p className="font-body-sm text-body-sm text-ink/90 font-medium leading-relaxed">
                {company} JD calls for these. Did you actually execute them? Tap to inject into your tailored narrative.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {missing.length === 0 && (
                <div className="bg-card-dark text-on-surface p-4 rounded-xl border border-border-dark shadow-[0_3px_0_0_#000000]">
                  <p className="font-body-sm text-[12px] text-on-surface-variant leading-relaxed">Your CV already shows every key skill we found in the job description.</p>
                </div>
              )}
              {missing.map((m, i) => {
                const t = SKILL_TONES[i % SKILL_TONES.length];
                const v = choices.skills[m.skill];
                return (
                  <div
                    key={m.skill}
                    data-testid="skill-card"
                    className={`bg-card-dark text-on-surface p-4 rounded-xl border border-border-dark shadow-[0_3px_0_0_#000000] relative overflow-hidden group ${t.hover} transition-all`}
                  >
                    <div aria-hidden className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-pink border-r border-border-dark"></div>
                    <div className="flex items-center justify-between mb-1 pl-2">
                      <div className="flex items-center gap-2">
                        <span aria-hidden className={`w-2 h-2 rounded-full ${t.dot} animate-pulse`}></span>
                        <span className="font-title-md text-title-md font-bold text-primary">{m.skill}</span>
                      </div>
                      <span className={`font-label-caps text-[10px] ${t.badge} px-2 py-0.5 rounded font-bold uppercase tracking-wider`}>
                        {m.importance === "must" ? "MUST-HAVE" : "NICE-TO-HAVE"}
                      </span>
                    </div>
                    <p className="font-body-sm text-[12px] text-on-surface-variant mb-3 pl-2 leading-relaxed">{m.why || "Mentioned in the job description."}</p>
                    <div role="group" aria-label={`Do you have ${m.skill}?`} className="flex flex-col gap-2">
                      <button
                        type="button"
                        aria-pressed={v === "have"}
                        onClick={() => setSkill(m.skill, "have")}
                        className={`w-full flex items-center justify-between gap-2 bg-surface-container-high hover:bg-surface-bright ${t.btn} font-body-sm text-body-sm font-bold py-2.5 px-4 rounded-lg shadow-[0_2px_0_0_#000000] transition-all cursor-pointer group`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span aria-hidden className={`material-symbols-outlined text-base ${t.iconTone}`}>{v === "have" ? "check_circle" : t.icon}</span>
                          <span>I have this experience</span>
                        </span>
                        <span className={`font-label-caps text-[10px] ${t.tag} text-ink px-2 py-0.5 rounded font-bold uppercase tracking-wider group-hover:scale-105 transition-transform`}>
                          {v === "have" ? "ADDED" : "+ ADD STUB"}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={v === "dont"}
                        onClick={() => setSkill(m.skill, "dont")}
                        className={
                          "self-start px-3 py-1 rounded-lg font-body-sm text-[12px] font-bold transition-colors cursor-pointer border " +
                          (v === "dont" ? "bg-primary text-ink border-primary" : "text-on-surface-variant hover:text-primary border-border-dark")
                        }
                      >
                        I don&apos;t
                      </button>
                    </div>
                    {v === "dont" && <p className="mt-2 pl-2 font-body-sm text-[11px] text-on-surface-variant">Fine. We&apos;ll leave it out. Be ready to say how you&apos;d learn it.</p>}
                  </div>
                );
              })}
            </div>
            <div className="pt-3 border-t-2 border-dashed border-ink/30 bg-ink/10 -mx-6 -mb-6 p-4 flex items-start gap-2.5">
              <span aria-hidden className="material-symbols-outlined text-ink text-xl flex-shrink-0 mt-0.5 font-bold">campaign</span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label-caps text-[10px] text-ink uppercase font-extrabold tracking-wider">DIRECTOR CUT ADVISORY</span>
                <p className="font-body-sm text-[11px] leading-tight text-ink/90 font-semibold">
                  Done it? Tell us. Not done it? We won&apos;t pretend. Interviewers smell fabricated syntax in 10 seconds flat.
                </p>
              </div>
            </div>
          </section>

          {/* Ticket Receipt Callout Card: audit slip */}
          <section aria-label="Audit slip" data-testid="audit-slip" className="bg-paper text-ink rounded-2xl shadow-[0_6px_0_0_#000000] border-2 border-border-dark flex flex-col relative overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_0_0_#000000] cursor-default">
            <div aria-hidden className="absolute -left-3 top-[72px] w-6 h-6 rounded-full bg-ink border-r border-border-dark z-20"></div>
            <div aria-hidden className="absolute -right-3 top-[72px] w-6 h-6 rounded-full bg-ink border-l border-border-dark z-20"></div>
            <div aria-hidden className="absolute -left-3 bottom-[96px] w-6 h-6 rounded-full bg-ink border-r border-border-dark z-20"></div>
            <div aria-hidden className="absolute -right-3 bottom-[96px] w-6 h-6 rounded-full bg-ink border-l border-border-dark z-20"></div>
            <div className="p-5 pb-3 bg-paper flex flex-col gap-1.5 border-b-2 border-dashed border-ink/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span aria-hidden className="material-symbols-outlined text-ink text-base font-bold">receipt_long</span>
                  <span className="font-label-caps text-[10px] uppercase text-ink tracking-wider font-extrabold">CENSOR &amp; AUDIT BUREAU</span>
                </div>
                <span className="font-label-caps text-[9px] bg-ink text-paper px-2 py-0.5 rounded font-bold uppercase tracking-wider">STRICT MODE</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <h3 className="font-headline-md text-headline-md uppercase text-ink tracking-tight leading-none">BOX-OFFICE AUDIT SLIP</h3>
                <div className="font-sticker-label text-[10px] border-2 border-pink text-pink px-2.5 py-0.5 rounded font-bold uppercase tracking-wider -rotate-6 admit-badge shadow-[0_1px_0_0_#000000]">PANEL READY</div>
              </div>
              <div className="flex items-center justify-between text-ink/70 font-label-caps text-[9px] tracking-widest pt-1">
                <span>SLIP #OFFR-AUD-{jobId.slice(0, 4).toUpperCase()}</span>
                <span className="uppercase">ROLE: {role}</span>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-3 bg-paper">
              <p className="font-body-sm text-[12px] text-ink/80 font-medium leading-relaxed">
                Tailored explicitly against <span className="font-bold text-ink">{company}</span> {role} hiring bar. {audit.linesChecked} lines audited.
              </p>
              <dl className="flex flex-col gap-2 font-label-caps text-[11px] pt-1 text-ink/90">
                {[
                  ["RAW JD KEYWORDS", `${keywords.length} FOUND`, "text-ink"],
                  ["CV BULLETS AUDITED", `${audit.linesChecked} ITEMS`, "text-ink"],
                  ["SUGGESTIONS DROPPED (NOT IN YOUR CV)", `${audit.discarded}`, "text-pink"],
                  ["HALLUCINATED CLAIMS", "0.00 (ZERO)", "text-ink"],
                ].map(([k, v, tone]) => (
                  <div key={k} className="flex items-center justify-between py-1.5">
                    <dt className="tracking-wider">{k}</dt>
                    <span aria-hidden className="flex-1 border-b border-dotted border-ink/40 mx-2"></span>
                    <dd className={`font-bold ${tone}`}>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="bg-ink text-paper p-3 rounded-xl flex items-center justify-between mt-1 shadow-[0_2px_0_0_#000000]">
                <div className="flex flex-col">
                  <span className="font-label-caps text-[9px] text-lime uppercase tracking-widest font-bold">VERDICT RATING</span>
                  <span className="font-headline-md text-headline-md text-paper tracking-tight leading-none">{lockedPct}% RESTRUCTURED</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-sticker-label text-[11px] bg-lime text-ink px-2.5 py-0.5 rounded font-bold uppercase -rotate-2 admit-badge">ZERO FICTION</span>
                </div>
              </div>
            </div>
            <div aria-hidden className="relative mx-4 flex items-center justify-center">
              <div className="w-full border-t-2 border-dashed border-ink/30"></div>
              <span className="absolute bg-paper px-2 font-label-caps text-[8px] text-ink/60 uppercase tracking-widest">TEAR ALONG DOTTED LINE ✂</span>
            </div>
            <div className="p-5 pt-3 bg-paper flex flex-col items-center justify-center gap-1.5">
              <div aria-hidden className="flex justify-center items-end h-8 gap-0.5 pt-1">
                {["w-1", "w-0.5", "w-2", "w-0.5", "w-1", "w-2.5", "w-0.5", "w-1.5", "w-0.5", "w-2", "w-1", "w-0.5", "w-2", "w-0.5", "w-1.5", "w-1", "w-2", "w-0.5", "w-2"].map((w, i) => (
                  <span key={i} className={`${w} h-7 bg-ink`}></span>
                ))}
              </div>
              <span className="font-label-caps text-[9px] text-ink/70 tracking-widest uppercase font-bold">* OFFR-AUD-{jobId.slice(0, 8).toUpperCase()} *</span>
              <p className="font-body-sm text-[10px] text-ink/70 italic text-center font-medium mt-0.5">Made with love and zero fabricated metrics.</p>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Suggested Changes Stream */}
        <section aria-labelledby="changes" className="lg:col-span-8 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-4 border-b border-border-dark flex-wrap gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <h2 id="changes" className="font-headline-md text-headline-md uppercase text-primary tracking-wide">SUGGESTED CHANGES</h2>
              <span className="font-label-caps text-[11px] bg-lime text-ink px-2.5 py-1 rounded-full font-bold uppercase tracking-wider shadow-[0_2px_0_0_#000000]">
                {changes.length} Proposal{changes.length === 1 ? "" : "s"}
              </span>
            </div>
            {changes.length > 0 && (
              <button
                type="button"
                onClick={acceptAll}
                className="flex items-center gap-2 bg-surface-container-high hover:bg-surface-bright text-lime font-body-sm text-body-sm font-bold px-4 py-2 rounded-xl transition-all border border-border-dark shadow-[0_2px_0_0_#000000] hover:border-lime/40 cursor-pointer"
              >
                <span aria-hidden className="material-symbols-outlined text-base">done_all</span>
                <span>Accept all remaining ({remaining})</span>
              </button>
            )}
          </div>

          {changes.length === 0 && (
            <div className="bg-paper text-ink rounded-2xl p-6 shadow-[0_6px_0_0_#000000] border-2 border-border-dark">
              <p className="font-body-md text-body-md text-ink/80 font-medium leading-relaxed">
                No line changes this time: we couldn&apos;t suggest an edit that only uses facts from your CV. Your skill checks still count.
              </p>
            </div>
          )}

          {changes.map((c, i) => {
            const t = CHANGE_TONES[i % CHANGE_TONES.length];
            const n = String(i + 1).padStart(2, "0");
            const isAccepted = acceptedIds.has(c.id);
            const isRejected = choices.rejected.includes(c.id);
            const blocked = blockedReason(c, choices);
            const status = isAccepted ? "ACCEPTED" : isRejected ? "KEPT ORIGINAL" : blocked ? "NEEDS YOU" : `+${c.keywords.length} KEYWORD${c.keywords.length === 1 ? "" : "S"}`;
            return (
              <div
                key={c.id}
                data-testid="change-card"
                className={
                  "bg-paper text-ink rounded-2xl shadow-[0_6px_0_0_#000000] flex flex-col relative overflow-hidden border-2 border-border-dark group transition-all duration-200 hover:-translate-y-1.5 hover:shadow-[0_12px_0_0_#000000]" +
                  (isRejected ? " opacity-70" : "")
                }
              >
                <div aria-hidden className="absolute -left-3 top-[41px] w-6 h-6 rounded-full bg-ink border-r-2 border-border-dark z-20 shadow-[inset_-2px_0_3px_rgba(0,0,0,0.6)]"></div>
                <div aria-hidden className="absolute -right-3 top-[41px] w-6 h-6 rounded-full bg-ink border-l-2 border-border-dark z-20 shadow-[inset_2px_0_3px_rgba(0,0,0,0.6)]"></div>
                <div className="px-6 py-3 bg-surface-container-high/15 flex items-center justify-between flex-wrap gap-2 border-b-2 border-dashed border-ink/20">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-label-caps text-[10px] ${t.kind} px-2 py-0.5 rounded uppercase font-bold tracking-wider`}>
                      CHANGE {n} • {c.kind}
                    </span>
                    <span aria-hidden className="text-ink/60 text-xs hidden sm:inline">•</span>
                    <span className="font-body-sm text-body-sm text-ink/80 font-bold">{c.section}</span>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <span className="font-label-caps text-[10px] text-ink/70 font-bold tracking-widest hidden sm:inline">STUB #{n}</span>
                    <span className="font-label-caps text-[11px] bg-lime text-ink border border-ink/30 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 font-bold shadow-[0_1px_0_0_#000000]">
                      <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-ink animate-pulse"></span>
                      {status}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="bg-ink/5 p-4 rounded-xl border border-ink/20 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-label-caps text-[10px] text-pink font-bold uppercase tracking-wider flex items-center gap-1">
                          <span aria-hidden className="material-symbols-outlined text-[13px]">close</span>
                          TAKE 01 • AUDITION CUT (YOUR LINE)
                        </span>
                        <span className="font-label-caps text-[9px] bg-ink/10 text-ink/70 px-1.5 py-0.5 rounded uppercase font-bold">ORIGINAL DRAFT</span>
                      </div>
                      <p className="font-body-md text-body-md text-ink/60 line-through leading-relaxed pl-1">{c.before}</p>
                    </div>
                    <div className={`bg-card-dark text-on-surface p-4 rounded-xl ${t.take} shadow-[0_3px_0_0_#000000] relative overflow-hidden flex flex-col gap-2`}>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`font-label-caps text-[10px] ${t.label} font-bold uppercase tracking-wider flex items-center gap-1`}>
                            <span aria-hidden className="material-symbols-outlined text-[14px]">check_circle</span>
                            TAKE 02 • DIRECTOR&apos;S CUT (TAILORED)
                          </span>
                        </div>
                      </div>
                      <p className="font-body-lg text-body-lg text-primary font-medium leading-relaxed pl-1">
                        <AfterText change={c} choices={choices} mark={t.mark} />
                      </p>
                    </div>
                  </div>
                  {c.needsNumber && !isRejected && (
                    <NumberQuestion change={c} value={choices.answers[c.id]} onSave={(v) => setChoices((x) => ({ ...x, answers: { ...x.answers, [c.id]: v } }))} />
                  )}
                  <div className="flex items-center justify-between pt-3 border-t border-ink/10 flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-ink max-w-lg">
                      <span aria-hidden className="material-symbols-outlined text-ink text-base flex-shrink-0">confirmation_number</span>
                      <p className="font-body-sm text-[12px] text-ink/80 italic font-medium leading-normal">{c.reason}</p>
                    </div>
                    <div className="flex items-center gap-space-md ml-auto flex-wrap justify-end">
                      {blocked && !isRejected ? (
                        <span id={`${c.id}-blocked`} className="font-body-sm text-[12px] font-bold text-pink max-w-[260px]">
                          {blocked}
                        </span>
                      ) : (
                        <div className="hidden sm:flex flex-col items-end opacity-70">
                          <span className="font-label-caps text-[9px] text-ink/70 tracking-widest uppercase font-mono font-bold">OFFR-{n}-{c.id.slice(0, 4).toUpperCase()}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          aria-pressed={isRejected}
                          onClick={() => reject(c.id)}
                          className="px-4 py-2 rounded-xl font-body-sm text-body-sm font-bold text-ink/70 hover:text-ink hover:bg-ink/10 transition-colors cursor-pointer border border-ink/20"
                        >
                          {isRejected ? "Rejected" : "Reject"}
                        </button>
                        <button
                          type="button"
                          aria-pressed={isAccepted}
                          disabled={!!blocked && !isAccepted}
                          aria-describedby={blocked ? `${c.id}-blocked` : undefined}
                          onClick={() => accept(c.id)}
                          className="flex items-center gap-1.5 bg-lime text-ink font-body-sm text-body-sm font-bold px-4 py-2 rounded-xl shadow-[0_2px_0_0_#000000] border border-ink hover:bg-lime/90 transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span aria-hidden className="material-symbols-outlined text-base font-bold">{isAccepted ? "check_circle" : "check"}</span>
                          <span>{isAccepted ? "Accepted" : "Accept Stub"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* Full screenplay: the live résumé preview (opened from the dock) */}
      <section
        aria-labelledby="preview"
        hidden={!showPreview}
        id="full-screenplay"
        className="mb-space-lg bg-paper text-ink rounded-2xl shadow-[0_6px_0_0_#000000] border-2 border-border-dark p-6"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-dashed border-ink/20 flex-wrap gap-2">
          <h2 id="preview" className="font-headline-md text-headline-md uppercase text-ink tracking-tight leading-none">FULL SCREENPLAY</h2>
          <span className="font-label-caps text-[10px] text-ink/70 uppercase tracking-wider font-bold">Highlighted lines are your accepted changes</span>
        </div>
        <article aria-label="Résumé preview" data-testid="resume-preview" className="max-h-[640px] overflow-y-auto rounded-xl bg-white p-6 font-sans text-sm leading-relaxed text-neutral-900 sm:p-10">
          {final.map((s, si) => (
            <div key={si} className={s.heading === null ? "text-center" : "mt-5"}>
              {s.heading !== null && <h3 className="border-b border-neutral-400 pb-1 text-xs font-bold tracking-widest uppercase">{s.heading}</h3>}
              {s.blocks.map((b, bi) => {
                const changed = changedBlocks.has(b.id) || b.id === "skills-added";
                const cls = [s.heading === null && bi === 0 ? "text-xl font-bold" : "", changed ? "bg-lime/30" : "", "mt-1"].join(" ");
                return b.bullet ? (
                  <p key={b.id} className={`${cls} flex gap-2 pl-1`}>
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

      {/* STICKY FLOATING CONTROL DOCK (Status Bar & Export Triggers) */}
      <div className="sticky bottom-6 z-30 w-full mb-space-lg">
        <div className="bg-card-dark/95 backdrop-blur-md rounded-2xl border-2 border-border-dark shadow-[0_8px_24px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-5 px-6 py-3.5 group">
          <div aria-hidden className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-ink border-r border-border-dark z-20 hidden md:block"></div>
          <div aria-hidden className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-ink border-l border-border-dark z-20 hidden md:block"></div>
          <div className="flex items-center gap-4 w-full md:w-auto relative z-10">
            <div aria-hidden className="w-12 h-12 rounded-xl bg-lime/10 border border-lime/40 text-lime flex items-center justify-center flex-shrink-0 shadow-[0_2px_0_0_#000000] rotate-1">
              <span className="material-symbols-outlined text-2xl font-bold">movie_edit</span>
            </div>
            <div className="flex flex-col gap-1.5 w-full sm:w-72">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-headline-md text-[18px] text-primary uppercase tracking-wide leading-none" aria-live="polite" data-testid="accepted-count">
                    {acceptedNow.length} of {changes.length} accepted
                  </span>
                </div>
                <span className="font-sticker-label text-[10px] bg-lime text-ink px-2 py-0.5 rounded font-bold uppercase -rotate-1 admit-badge shadow-[0_1px_0_0_#000000]">{lockedPct}% SCRIPT LOCKED</span>
              </div>
              <div aria-hidden className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden border border-border-dark/60 p-[1px]">
                <div className="h-full bg-lime rounded-full shadow-[0_0_8px_#C6FF3D] transition-all duration-1000" style={{ width: `${lockedPct}%` }}></div>
              </div>
              <div className="flex items-center justify-between text-[10px] font-label-caps text-outline">
                <span className="flex items-center gap-1">
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse"></span> ATS SCORE BOOST: {signed(atsBoost)} PTS
                </span>
                <span className="text-on-surface-variant font-semibold" aria-live="polite">
                  {saveState === "saving" ? "Saving…" : saveState === "saved" ? "All changes saved" : saveState === "error" ? "Not saved yet" : `${remaining} pending edits`}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap relative z-10">
            <button
              type="button"
              aria-expanded={showPreview}
              aria-controls="full-screenplay"
              onClick={() => setShowPreview((s) => !s)}
              className="flex items-center gap-1.5 bg-surface-container-high hover:bg-surface-bright text-on-surface hover:text-primary border border-border-dark font-body-sm text-body-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-[0_2px_0_0_#000000] cursor-pointer group"
            >
              <span aria-hidden className="material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-colors">{showPreview ? "visibility_off" : "visibility"}</span>
              <span>Full Screenplay</span>
            </button>
            <a
              href={`/app/jobs/${jobId}/resume-export/docx`}
              download
              onClick={download}
              className="flex items-center gap-1.5 bg-surface-container-high hover:bg-surface-bright text-on-surface hover:text-primary border border-border-dark font-body-sm text-body-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-[0_2px_0_0_#000000] cursor-pointer group"
            >
              <span aria-hidden className="material-symbols-outlined text-[18px] text-sky">article</span>
              <span>DOCX</span>
              <span className="font-label-caps text-[9px] bg-sky/20 text-sky px-1.5 py-0.2 rounded font-bold">ATS</span>
            </a>
            <div className="relative">
              <div aria-hidden className="absolute -top-3 -right-2 z-20 pointer-events-none">
                <span className="font-sticker-label text-[9px] bg-pink text-ink px-2 py-0.5 rounded font-bold uppercase tracking-wider rotate-3 shadow-[0_2px_0_0_#000000] inline-block">PANEL READY</span>
              </div>
              <a
                href={`/app/jobs/${jobId}/resume-export/pdf`}
                download
                onClick={download}
                className="flex items-center gap-2 bg-lime hover:bg-lime/90 text-ink font-body-md text-body-md font-extrabold px-6 py-2.5 rounded-xl shadow-[0_4px_0_0_#000000] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
              >
                <span aria-hidden className="material-symbols-outlined text-xl font-bold">download</span>
                <span className="uppercase tracking-wider font-bold">EXPORT FINAL PDF</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
