import type { Metadata } from "next";
import Link from "next/link";
import { StitchCopy } from "@/components/stitch/StitchCopy";
import { Receipt, type ReceiptLine } from "@/components/ui/Receipt";
import { markViewedDone, requireActiveJob, stepTitle } from "@/lib/data";
import { durationLabel, mmss, paceLabel, TARGET_ANSWER_SEC, type Moment, type ScorecardData } from "@/lib/interview";
import { readScorecard } from "@/lib/interview-server";
import { stepHref } from "@/lib/steps";
import { createClient } from "@/lib/supabase/server";
import { DrillButton, ReceiptActions, RetryScore } from "./ScorecardActions";

type Props = { params: Promise<{ jobId: string }>; searchParams: Promise<{ round?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Scorecard") };
}

type Tone = "lime" | "gold" | "pink";
const TONE: Record<Tone, { dot: string; text: string; bar: string; hover: string }> = {
  lime: { dot: "bg-good shadow-[0_0_8px_var(--c-good)]", text: "text-good-fg", bar: "bg-good shadow-[0_0_8px_var(--c-good)]", hover: "hover:border-good/50" },
  gold: { dot: "bg-ok shadow-[0_0_8px_var(--c-ok)]", text: "text-ok-fg", bar: "bg-ok shadow-[0_0_8px_var(--c-ok)]", hover: "hover:border-ok/50" },
  pink: { dot: "bg-low shadow-[0_0_8px_var(--c-low)]", text: "text-low-fg", bar: "bg-low shadow-[0_0_8px_var(--c-low)]", hover: "hover:border-low/50" },
};
const toneFor = (score: number): Tone => (score >= 7 ? "lime" : score >= 6 ? "gold" : "pink");
const VERDICT_CHIP: Record<ScorecardData["verdict"], { label: string; cls: string }> = {
  HIT: { label: "Safe Pass", cls: "bg-good/10 text-good-fg border-good/30" },
  "SEMI-HIT": { label: "Conditional Pass", cls: "bg-ok/10 text-ok-fg border-ok/30" },
  FLOP: { label: "Needs Work", cls: "bg-low/10 text-low-ink-fg border-low/30" },
};
const FIX_TAG = ["bg-pink/20 text-pink-ink-fg border border-pink/40", "bg-gold text-ink-fg shadow-[1px_1px_0px_var(--c-shadow)]", "bg-lime text-ink-fg shadow-[1px_1px_0px_var(--c-shadow)]"];
const ROUND_NAME = { 1: "Role", 2: "HR" } as const;

const clip = (text: string, n: number) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);
const at = (s: number | null) => (s === null ? "--:--" : mmss(s));
const moment = (m: Moment | null) => (m ? `@${at(m.at)} “${clip(m.text, 38)}”` : "Not enough answers");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Notches({ ink = false }: { ink?: boolean }) {
  const border = ink ? "border-ink-edge" : "border-white-edge";
  return (
    <>
      <div aria-hidden className={`absolute -left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-background rounded-full border-2 ${border} z-10`}></div>
      <div aria-hidden className={`absolute -right-3.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-background rounded-full border-2 ${border} z-10`}></div>
    </>
  );
}

function TrackerStrip({ company, role, extra, note }: { company: string; role: string; extra?: string; note?: string }) {
  return (
    <div className="w-full bg-surface-container-lowest py-space-sm px-space-md rounded-lg mb-space-lg flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-space-sm flex-wrap">
        <span aria-hidden className={`inline-block w-2.5 h-2.5 rounded-full ${extra ? "bg-lime shadow-[0_0_8px_var(--c-lime)]" : "bg-outline"}`}></span>
        <span className="font-label-caps text-label-caps text-lime-fg uppercase tracking-caps">STEP 5 OF 5</span>
        <span aria-hidden className="text-outline text-xs">•</span>
        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-caps">
          SCORECARD / {company.toUpperCase()} ({role.toUpperCase()})
        </span>
        {extra && (
          <>
            <span aria-hidden className="text-outline text-xs">•</span>
            <span className="font-label-caps text-label-caps text-gold-fg uppercase tracking-caps">{extra}</span>
          </>
        )}
      </div>
      {note && (
        <div className="flex items-center gap-space-xs text-on-surface-variant text-xs font-body-sm">
          <span aria-hidden className="material-symbols-outlined icon-sm text-lime-fg">science</span>
          <span>{note}</span>
        </div>
      )}
    </div>
  );
}

function StepNav({ jobId, middle, next }: { jobId: string; middle: React.ReactNode; next?: { href: string; label: string } }) {
  return (
    <nav aria-label="Step navigation" className="w-full bg-ink py-space-md px-space-lg rounded-xl mb-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-md shadow-[4px_4px_0px_var(--c-shadow)]">
      <Link className="flex min-h-tap items-center gap-2 rounded-md text-on-surface-variant hover:text-on-surface transition-colors font-title-md text-sm" href={stepHref(jobId, "interview")}>
        <span aria-hidden className="material-symbols-outlined icon-md">arrow_back</span>
        <span>Back: Mock interview</span>
      </Link>
      <div className="flex flex-wrap items-center justify-center gap-space-xs text-on-surface-variant text-body-sm text-center">{middle}</div>
      {next && (
        <Link className="flex items-center gap-space-xs bg-lime text-ink-fg font-title-md text-sm px-space-md py-space-sm rounded-full shadow-[2px_2px_0px_var(--c-shadow)] hover:bg-primary-fixed-dim transition-all active:scale-[0.98]" href={next.href}>
          <span>{next.label}</span>
          <span aria-hidden className="material-symbols-outlined icon-md font-bold">arrow_forward</span>
        </Link>
      )}
    </nav>
  );
}

/* Exact port of Stitch 10-scorecard, filled from the saved scorecard for the chosen round. */
export default async function ScorecardPage({ params, searchParams }: Props) {
  const { jobId } = await params;
  const { round: roundParam } = await searchParams;
  const ctx = await requireActiveJob(jobId);
  const company = ctx.job.company_name;
  const role = ctx.job.role_title;

  if (!ctx.scorecardUnlocked) {
    return (
      <div className="flex flex-col w-full">
        <TrackerStrip company={company} role={role} />
        <div data-testid="scorecard-locked" className="relative bg-card-dark p-space-lg rounded-2xl border-2 border-white-edge flex flex-col items-center text-center gap-space-md shadow-[4px_4px_0px_var(--c-shadow)] select-none overflow-hidden mb-space-xl">
          <Notches />
          <span className="font-mono text-xs text-lime-fg font-bold uppercase tracking-caps bg-lime/10 px-2 py-1 rounded border border-lime/30">NO TELEMETRY YET</span>
          <span aria-hidden className="material-symbols-outlined text-[48px] text-outline">lock</span>
          <h1 className="font-headline-md text-h1 text-primary-fg tracking-wide uppercase leading-tight">NO REVIEWS YET.</h1>
          <p className="font-body-md text-body-md text-on-surface-variant m-0 leading-relaxed max-w-xl">Your scorecard appears after your first mock round. Do Round 1 and the critics will have something to say.</p>
          <Link className="inline-flex items-center justify-center gap-2 px-6 h-control-md bg-lime text-ink-fg font-title-md text-sm rounded-full shadow-[3px_3px_0px_var(--c-shadow)] hover:bg-primary-fixed-dim hover:-translate-y-0.5 transition-all active:scale-[0.98] border-2 border-ink-edge font-bold" href={stepHref(jobId, "interview")}>
            <span aria-hidden className="material-symbols-outlined icon-sm font-bold">videocam</span>
            <span>Start a mock round</span>
          </Link>
        </div>
        <StepNav
          jobId={jobId}
          middle={
            <>
              <span aria-hidden className="inline-block w-2 h-2 rounded-full bg-outline"></span>
              <span>Locked until your first mock round</span>
            </>
          }
        />
      </div>
    );
  }

  await markViewedDone(jobId, "scorecard", ctx.progress.scorecard);
  const doneRounds = ([1, 2] as const).filter((r) => ctx.completedInterviews.some((i) => i.round === r));
  const wanted = Number(roundParam);
  const round = doneRounds.find((r) => r === wanted) ?? ctx.completedInterviews[0].round;
  const interview = ctx.completedInterviews.find((i) => i.round === round)!;
  const supabase = await createClient();
  const { data: row } = await supabase.from("scorecards").select("*").eq("interview_id", interview.id).maybeSingle();
  const sc = row ? readScorecard(row) : null;
  const roundName = ROUND_NAME[round as 1 | 2] ?? "Role";
  const roomHref = (r: number) => `/app/jobs/${jobId}/room?round=${r}`;
  const next = round === 1 ? { href: roomHref(2), label: "Start Round 2: HR" } : { href: stepHref(jobId, "overview"), label: "Back to Overview" };

  const tabs =
    doneRounds.length > 1 ? (
      <nav aria-label="Rounds" data-testid="round-tabs" className="inline-flex items-center self-start bg-ink p-1 rounded-full border border-ink-border shadow-[2px_2px_0px_var(--c-shadow)] gap-1 mb-space-md">
        {doneRounds.map((r) => (
          <Link
            key={r}
            href={`${stepHref(jobId, "scorecard")}?round=${r}`}
            aria-current={r === round ? "page" : undefined}
            className={`px-4 py-1.5 rounded-full font-label-caps text-xs uppercase font-bold tracking-caps transition-all ${r === round ? "bg-lime text-ink-fg shadow-[1px_1px_0px_var(--c-shadow)]" : "text-paper-fg/80 hover:text-white-fg"}`}
          >
            Round {r}: {ROUND_NAME[r]}
          </Link>
        ))}
      </nav>
    ) : null;

  if (!sc) {
    return (
      <div className="flex flex-col w-full">
        <TrackerStrip company={company} role={role} extra={`ROUND ${round} • REVIEW PENDING`} />
        {tabs}
        <div data-testid="scorecard-retry" className="relative bg-card-dark p-space-lg rounded-2xl border-2 border-white-edge flex flex-col items-center text-center gap-space-md shadow-[4px_4px_0px_var(--c-shadow)] select-none overflow-hidden mb-space-xl">
          <Notches />
          <span className="font-mono text-xs text-gold-fg font-bold uppercase tracking-caps bg-gold/10 px-2 py-1 rounded border border-gold/30">TRANSCRIPT SAVED</span>
          <h1 className="font-headline-md text-h1 text-primary-fg tracking-wide uppercase leading-tight">NAISHA&apos;S STILL WRITING YOUR REVIEW.</h1>
          <p className="font-body-md text-body-md text-on-surface-variant m-0 leading-relaxed max-w-xl">Your answers are safe. The scoring didn&apos;t finish this time, so give it another go.</p>
          <RetryScore jobId={jobId} interviewId={interview.id} />
        </div>
        <StepNav jobId={jobId} middle={<span>Round {round} {roundName} Mock saved • Review pending</span>} />
      </div>
    );
  }

  const d = sc.delivery;
  const pct = Math.round(sc.overall * 10);
  const code = `PH-${interview.id.slice(0, 4).toUpperCase()}`;
  const passing = sc.dimensions.filter((x) => x.score >= 7).length;
  const chip = VERDICT_CHIP[sc.verdict];
  const receiptLines: ReceiptLine[] = [
    { label: "Round", value: `${round} · ${roundName}` },
    { label: "Duration", value: durationLabel(d.durationSec) },
    { label: "Strongest", value: moment(d.strongest) },
    { label: "Weakest", value: moment(d.weakest) },
    { label: "Fillers", value: d.fillerTotal ? `${d.fillerTotal}${d.topFiller ? ` (mostly “${d.topFiller}”)` : ""}` : "0" },
    { label: "Pace", value: d.wpm === null ? "Typed answers" : `${d.wpm} WPM · ${paceLabel(d.wpm)}` },
  ];
  const avg = d.avgAnswerSec;
  const avgBadge =
    avg > TARGET_ANSWER_SEC
      ? { left: `-${Math.round(((avg - TARGET_ANSWER_SEC) / avg) * 100)}% NEEDED`, right: "OVERLONG", rightCls: "text-pink-ink-fg bg-pink/10 border border-pink/30" }
      : avg < 30
        ? { left: "ADD DETAIL", right: "TOO SHORT", rightCls: "text-pink-ink-fg bg-pink/10 border border-pink/30" }
        : { left: "ON TARGET", right: "SPOT ON", rightCls: "text-ink-fg/80 bg-ink/10" };
  const fillerHeavy = d.fillerTotal >= 5;
  const maxPause = Math.round(d.maxPause * 10) / 10;

  type Frame = { tone: Tone; tag: string; badge: string; icon: string; title: string; at: number | null; body: React.ReactNode; noteLabel: string; note: string; noteIcon: string; copy?: string };
  const frames: Frame[] = [];
  if (d.weakest) {
    frames.push({ tone: "pink", tag: "FLOP MOMENT", badge: "RE-TAKE", icon: "speed", title: "Scene: Your weakest answer", at: d.weakest.at, body: <p className="italic m-0 font-medium text-white-fg">&quot;{clip(d.weakest.text, 160)}&quot;</p>, noteLabel: "DIRECTOR'S NOTE", note: sc.topFixes[0]?.why ?? "Lead with what you did and the result.", noteIcon: "edit_note" });
  }
  for (const c of sc.directorsCut) {
    frames.push({
      tone: "lime",
      tag: "POLISHED CUT",
      badge: "POLISHED CUT",
      icon: "auto_fix_high",
      title: c.question ? `Scene: ${clip(c.question, 60)}` : "Scene: Re-graded answer",
      at: c.at,
      body: (
        <div className="flex flex-col gap-1">
          <p className="text-pink-fg line-through m-0 font-medium">&quot;{clip(c.before, 160)}&quot;</p>
          <p className="text-white-fg font-bold m-0 text-xs">&quot;{c.after}&quot;</p>
        </div>
      ),
      noteLabel: "DIRECTOR'S VERDICT",
      note: c.note,
      noteIcon: "verified",
      copy: c.after,
    });
  }
  if (d.strongest) {
    frames.push({ tone: "gold", tag: "CUT & PRINT", badge: "CUT & PRINT", icon: "military_tech", title: "Scene: Your strongest answer", at: d.strongest.at, body: <p className="italic m-0 font-medium text-white-fg">&quot;{clip(d.strongest.text, 160)}&quot;</p>, noteLabel: "DIRECTOR'S NOTE", note: "Keep this one. Say it the same way in the real room.", noteIcon: "check_circle" });
  }
  const frameCls: Record<Tone, { tag: string; badge: string; hover: string; noteBorder: string }> = {
    pink: { tag: "bg-pink", badge: "bg-pink/20 text-pink-fg border-pink/40", hover: "hover:border-pink", noteBorder: "border-pink/40" },
    lime: { tag: "bg-lime", badge: "bg-lime/20 text-lime-fg border-lime/40", hover: "hover:border-lime", noteBorder: "border-lime/50" },
    gold: { tag: "bg-gold", badge: "bg-gold/20 text-gold-fg border-gold/40", hover: "hover:border-gold", noteBorder: "border-gold/40" },
  };
  const sprockets = (
    <div aria-hidden className="flex items-center gap-2 sm:gap-3 shrink-0">
      {["", "", " hidden sm:inline-block", " hidden md:inline-block", ""].map((h, i) => (
        <span key={i} className={`w-3 h-2 sm:w-3.5 sm:h-2.5 bg-ink rounded-sm shadow-[1px_1px_0px_var(--c-shadow)] border border-ink-edge/40 shrink-0${h}`}></span>
      ))}
    </div>
  );
  const issue = sc.inconsistencies[0];

  return (
    <div className="flex flex-col w-full">
      <TrackerStrip company={company} role={role} extra={`ROUND ${round} • ${sc.verdict}`} note="Scored from your saved transcript" />
      {tabs}
      <div className="gap-space-lg mb-space-xl flex flex-col">
        {/* LEFT COLUMN: Box-Office Receipt Poster */}
        <div className="flex flex-col gap-space-sm">
          <Receipt round={`ROUND ${round} · ${company}`} lines={receiptLines} overall={sc.overall} verdict={sc.verdict} archetype={sc.archetype} code={code} />
          <ReceiptActions data={{ round: `Round ${round} ${roundName}`, lines: receiptLines, overall: sc.overall, verdict: sc.verdict, archetype: sc.archetype, code, company }} />
        </div>

        {/* RIGHT COLUMN: Detailed Analytics, Cards & Director's Cut */}
        <div className="flex flex-col gap-space-lg w-full">
          {/* Section Header with Verdict & Retake Button */}
          <div className="relative bg-card-dark p-space-lg rounded-2xl border-2 border-white-edge flex flex-col gap-space-md shadow-[4px_4px_0px_var(--c-shadow)] hover:shadow-[6px_6px_0px_var(--c-shadow)] hover:border-lime hover:-translate-y-0.5 transition-all duration-base select-none overflow-hidden">
            <Notches />
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-space-xs mb-2">
                  <span className="font-mono text-xs text-lime-fg font-bold uppercase tracking-wide bg-lime/10 px-2 py-1 rounded border border-lime/30">ROUND {round} TELEMETRY • {sc.archetype.toUpperCase()}</span>
                </div>
                <h1 className="font-headline-md text-headline-md text-primary-fg tracking-wide uppercase leading-tight mt-0.5 mb-2 break-words">{sc.headline}</h1>
                <p className="font-body-md text-body-md text-on-surface-variant m-0 leading-relaxed max-w-3xl">
                  {durationLabel(d.durationSec)} parsed across {d.answers} {d.answers === 1 ? "answer" : "answers"}. Here is the unvarnished telemetry from Naisha&apos;s mock interrogation.
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-3 self-stretch sm:self-auto justify-end">
                <Link className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-space-md py-3 rounded-lg bg-surface-container-high text-on-surface hover:text-lime-fg hover:bg-surface-container hover:border-lime/40 border border-ink-edge/40 transition-all shadow-[2px_2px_0px_var(--c-shadow)] active:scale-[0.98]" href={roomHref(round)}>
                  <span aria-hidden className="material-symbols-outlined icon-md">replay</span>
                  <span className="font-title-md text-xs font-bold">Retake Round {round}</span>
                </Link>
              </div>
            </div>
            <div className="pt-space-sm border-t border-ink-edge/30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-space-md bg-surface-container-lowest/60 p-3 rounded-xl border border-ink-edge/20">
              <div className="flex flex-wrap items-center gap-space-md">
                <div className="flex items-baseline gap-2">
                  <span className="font-label-caps text-xs text-outline uppercase tracking-wide font-bold">OVERALL SCORE:</span>
                  <span className="font-display-number text-[28px] leading-none text-lime-fg font-black tracking-tight" data-testid="scorecard-overall">{sc.overall.toFixed(1)}</span>
                  <span className="font-mono text-xs text-outline">/10</span>
                </div>
                <div aria-hidden className="h-6 w-px bg-border-dark hidden sm:block"></div>
                <span className={`inline-flex items-center gap-2 px-2 py-1 rounded font-label-caps text-xs font-bold uppercase tracking-wide border ${chip.cls}`}>
                  {sc.verdict} · {chip.label}
                </span>
              </div>
              <div className="flex-1 flex flex-col gap-1 max-w-md">
                <div className="flex flex-wrap items-center justify-between gap-2 font-label-caps text-xs uppercase font-bold tracking-wide">
                  <span className="text-on-surface-variant">Candidate Score: {pct}%</span>
                  <span className="text-lime-fg flex items-center gap-1">
                    <span aria-hidden className="material-symbols-outlined icon-sm">flag</span>Benchmark Safe Pass: 70%
                  </span>
                </div>
                <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden relative border border-ink-edge/40" role="img" aria-label={`Score ${pct}% against a 70% safe pass`}>
                  <div className="absolute left-[70%] top-0 bottom-0 w-0.5 bg-white z-10 opacity-75"></div>
                  <div className="bg-lime h-full rounded-full shadow-[0_0_8px_var(--c-lime)] transition-all duration-base" style={{ width: `${pct}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* 7 Core Dimensions Score Grid */}
          <div className="dim-block flex flex-col bg-primary p-4 sm:p-space-lg sm:px-8 rounded-2xl border-2 border-ink-edge shadow-[6px_6px_0px_var(--c-shadow)]">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                <div className="flex items-center gap-2">
                  <h2 className="font-label-caps text-label-caps uppercase tracking-caps text-ink-fg font-bold m-0">7 CORE DIMENSIONS</h2>
                  <span className="hidden sm:inline font-mono text-xs text-ink-fg/70 bg-ink/10 px-2 py-1 rounded font-bold uppercase tracking-caps">Target: ≥7.0 Safe Pass</span>
                </div>
                <div role="radiogroup" aria-label="Filter dimensions" className="inline-flex flex-wrap items-center bg-ink p-1 rounded-2xl sm:rounded-full border border-ink-edge shadow-[2px_2px_0px_var(--c-shadow)] gap-1 select-none">
                  {[
                    { v: "all", label: `All Dimensions (${sc.dimensions.length})`, dot: null },
                    { v: "passing", label: `Passing (${passing})`, dot: "bg-lime" },
                    { v: "review", label: `Review Needed (${sc.dimensions.length - passing})`, dot: "bg-pink" },
                  ].map((f) => (
                    <label key={f.v} className="filter-btn px-3 py-1 rounded-full font-label-caps text-xs uppercase font-bold tracking-caps transition-all text-paper-fg/80 hover:text-white-fg cursor-pointer has-[:checked]:bg-lime has-[:checked]:text-ink-fg has-[:checked]:hover:text-ink-fg has-[:checked]:shadow-[1px_1px_0px_var(--c-shadow)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lime has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-ink flex items-center gap-2">
                      <input type="radio" name="dim-filter" value={f.v} defaultChecked={f.v === "all"} className="sr-only" />
                      {f.dot && <span aria-hidden className={`w-1.5 h-1.5 rounded-full ${f.dot}`}></span>}
                      <span>{f.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
              {sc.dimensions.map((dim, i) => {
                const t = TONE[toneFor(dim.score)];
                const last = i === sc.dimensions.length - 1 && sc.dimensions.length % 2 === 1;
                return (
                  <div key={dim.key} data-status={dim.score >= 7 ? "passing" : "review"} data-testid={`dim-${dim.key}`} className={`dimension-card group bg-card-dark p-space-md rounded-xl flex flex-col justify-between border-2 border-border-dark ${t.hover} transition-all duration-base shadow-[3px_3px_0px_var(--c-shadow)] hover:shadow-[5px_5px_0px_var(--c-shadow)] hover:-translate-y-0.5 select-none${last ? " md:col-span-2" : ""}`}>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between pb-2 border-b border-border-dark">
                        <div className="flex items-center gap-2">
                          <span aria-hidden className={`w-2 h-2 rounded-full ${t.dot}`}></span>
                          <span className="font-title-md text-xs text-on-surface font-bold group-hover:text-primary-fg transition-colors">
                            {i + 1}. {dim.label}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className={`font-display-number text-xl leading-none ${t.text} font-black group-hover:scale-105 transition-transform duration-fast`}>{dim.score.toFixed(1)}</span>
                          <span className="font-mono text-xs text-outline font-semibold">/10</span>
                        </div>
                      </div>
                      <div className="w-full bg-surface-container-lowest h-2 rounded-full overflow-hidden">
                        <div className={`${t.bar} h-full rounded-full`} style={{ width: `${dim.score * 10}%` }}></div>
                      </div>
                      <div className="flex items-start gap-2 text-on-surface-variant font-body-sm text-xs bg-surface-container-lowest/80 p-3 rounded-lg border border-border-dark">
                        <span aria-hidden className={`material-symbols-outlined icon-sm ${t.text} shrink-0 mt-0.5`}>format_quote</span>
                        {dim.quote ? (
                          <p className="italic m-0 text-paper-fg/90 font-medium" title={dim.note}>
                            &quot;{clip(dim.quote, 90)}&quot; <span className={`font-mono not-italic ${t.text} font-bold text-xs ml-1`}>({at(dim.at)})</span>
                          </p>
                        ) : (
                          <p className="m-0 text-paper-fg/90 font-medium">{dim.note}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DELIVERY TELEMETRY STATS ROW */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-4 gap-space-sm" data-testid="delivery-stats">
            {/* Stat 1: Pacing Speed */}
            <div className="bg-paper text-ink-fg p-4 rounded-xl border-2 border-ink-edge shadow-[4px_4px_0px_var(--c-shadow)] flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-fast select-none">
              <div>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-ink-edge/10">
                  <span className="font-label-caps text-xs font-bold uppercase tracking-caps text-ink-fg/75">PACING SPEED</span>
                  <div className="w-6 h-6 rounded-full bg-lime/20 border border-lime/40 flex items-center justify-center shrink-0">
                    <span aria-hidden className="material-symbols-outlined icon-sm text-ink-fg font-bold">speed</span>
                  </div>
                </div>
                <div className="my-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-md text-3xl leading-none text-ink-fg font-black tracking-tight">{d.wpm ?? "—"}</span>
                    <span className="font-mono text-sm font-bold text-ink-fg/70 uppercase">WPM</span>
                  </div>
                  <p className="font-body-sm text-xs text-ink-fg/80 mt-2 mb-0 font-medium leading-snug">{d.wpm === null ? "All answers were typed" : "Optimal: 130–150 wpm"}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-ink-edge/10 flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-lime text-ink-fg rounded font-label-caps text-xs font-bold uppercase tracking-caps border border-ink-edge shadow-[1px_1px_0px_var(--c-shadow)]">
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-ink"></span> {paceLabel(d.wpm).toUpperCase()}
                </span>
                <span className="font-mono text-xs text-ink-fg/80 bg-ink/10 px-2 py-1 rounded font-bold uppercase tracking-caps">{d.answers} ANSWERS</span>
              </div>
            </div>

            {/* Stat 2: Filler Crutch */}
            <div className="bg-paper text-ink-fg p-4 rounded-xl border-2 border-ink-edge shadow-[4px_4px_0px_var(--c-shadow)] flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-fast select-none">
              <div>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-ink-edge/10">
                  <span className="font-label-caps text-xs font-bold uppercase tracking-caps text-ink-fg/75">FILLER CRUTCH</span>
                  <div className="w-6 h-6 rounded-full bg-pink/20 border border-pink/40 flex items-center justify-center shrink-0">
                    <span aria-hidden className="material-symbols-outlined icon-sm text-pink-fg font-bold">chat_bubble</span>
                  </div>
                </div>
                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline-md text-3xl leading-none text-pink-deep-fg font-black tracking-tight" data-testid="filler-total">{d.fillerTotal}×</span>
                  </div>
                  <p className="font-body-sm text-xs text-ink-fg/80 mt-2 mb-0 font-medium leading-snug">
                    {d.topFiller ? (
                      <>
                        <span className="font-bold text-ink-fg">&apos;{cap(d.topFiller)}&apos;</span> repeated {d.fillers[d.topFiller]}×
                      </>
                    ) : (
                      "No filler words caught"
                    )}
                  </p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-ink-edge/10 flex items-center justify-between gap-2 flex-wrap">
                {fillerHeavy ? (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-pink-deep text-white-fg rounded font-label-caps text-xs font-bold uppercase tracking-caps border border-ink-edge shadow-[1px_1px_0px_var(--c-shadow)]">
                    <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-white"></span> CRUTCH ALERT
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-lime text-ink-fg rounded font-label-caps text-xs font-bold uppercase tracking-caps border border-ink-edge shadow-[1px_1px_0px_var(--c-shadow)]">
                    <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-ink"></span> CLEAN TAKE
                  </span>
                )}
                <span className="font-mono text-xs text-pink-ink-fg bg-pink/10 border border-pink/30 px-2 py-1 rounded font-bold uppercase tracking-caps">
                  {d.fillersPerMin === null ? "TYPED" : `${d.fillersPerMin} / MIN`}
                </span>
              </div>
            </div>

            {/* Stat 3: Dead Air / Pauses */}
            <div className="bg-paper text-ink-fg p-4 rounded-xl border-2 border-ink-edge shadow-[4px_4px_0px_var(--c-shadow)] flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-fast select-none">
              <div>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-ink-edge/10">
                  <span className="font-label-caps text-xs font-bold uppercase tracking-caps text-ink-fg/75">DEAD AIR</span>
                  <div className="w-6 h-6 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center shrink-0">
                    <span aria-hidden className="material-symbols-outlined icon-sm text-gold-fg font-bold">hourglass_empty</span>
                  </div>
                </div>
                <div className="my-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline-md text-3xl leading-none text-ink-fg font-black tracking-tight">{d.longPauses}</span>
                    <span className="font-mono text-sm font-bold text-ink-fg/70 uppercase">GAPS</span>
                  </div>
                  <p className="font-body-sm text-xs text-ink-fg/80 mt-2 mb-0 font-medium leading-snug">{d.wpm === null ? "Pauses aren't timed for typed answers" : "Pauses longer than 4s mid-answer"}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-ink-edge/10 flex items-center justify-between gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1 px-2 py-1 ${d.longPauses > 0 ? "bg-gold" : "bg-lime"} text-ink-fg rounded font-label-caps text-xs font-bold uppercase tracking-caps border border-ink-edge shadow-[1px_1px_0px_var(--c-shadow)]`}>
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-ink"></span> {d.longPauses > 0 ? "REHEARSE" : "SMOOTH"}
                </span>
                <span className="font-mono text-xs text-ink-fg/80 bg-ink/10 px-2 py-1 rounded font-bold uppercase tracking-caps">MAX: {maxPause}s</span>
              </div>
            </div>

            {/* Stat 4: Avg Duration */}
            <div className="bg-paper text-ink-fg p-4 rounded-xl border-2 border-ink-edge shadow-[4px_4px_0px_var(--c-shadow)] flex flex-col justify-between hover:-translate-y-0.5 transition-transform duration-fast select-none">
              <div>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-ink-edge/10">
                  <span className="font-label-caps text-xs font-bold uppercase tracking-caps text-ink-fg/75">AVG DURATION</span>
                  <div className="w-6 h-6 rounded-full bg-ink/10 border border-ink-edge/20 flex items-center justify-center shrink-0">
                    <span aria-hidden className="material-symbols-outlined icon-sm text-ink-fg font-bold">timer</span>
                  </div>
                </div>
                <div className="my-2">
                  <div className="flex items-baseline gap-1">
                    <span className="font-headline-md text-3xl leading-none text-ink-fg font-black tracking-tight">{durationLabel(avg)}</span>
                  </div>
                  <p className="font-body-sm text-xs text-ink-fg/80 mt-2 mb-0 font-medium leading-snug">Benchmark target: {TARGET_ANSWER_SEC}s</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-ink-edge/10 flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center px-2 py-1 bg-ink text-paper-fg rounded font-label-caps text-xs font-bold uppercase tracking-caps shadow-[1px_1px_0px_var(--c-shadow)]">{avgBadge.left}</span>
                <span className={`font-mono text-xs px-2 py-1 rounded font-bold uppercase tracking-caps ${avgBadge.rightCls}`}>{avgBadge.right}</span>
              </div>
            </div>
          </div>

          {/* EDITORIAL INSIGHT CARDS */}
          <div className="flex flex-col gap-space-md">
            {/* DISCREPANCY AUDIT CARD */}
            <div data-testid="inconsistencies" className="relative bg-paper text-ink-fg rounded-2xl border-2 border-ink-edge shadow-[6px_6px_0px_var(--c-shadow)] overflow-hidden select-none">
              <Notches ink />
              <div className={`${issue ? "bg-pink" : "bg-lime"} text-ink-fg px-space-md py-3 border-b-2 border-ink-edge flex flex-wrap items-center justify-between gap-2`}>
                <div className="flex items-center gap-2">
                  <span aria-hidden className="material-symbols-outlined icon-md text-ink-fg font-bold">theaters</span>
                  <span className="font-label-caps text-xs font-bold tracking-caps uppercase text-ink-fg">OFFERAZI CINEMA ARCHIVES • CENSOR AUDIT</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs bg-ink text-paper-fg px-2 py-1 rounded font-bold uppercase tracking-caps">STUB NO. {code}</span>
                  <span className={`bg-ink ${issue ? "text-pink-fg" : "text-lime-fg"} font-label-caps text-xs px-2 py-1 rounded font-bold uppercase tracking-caps`}>{issue ? "INTEGRITY RED-FLAG" : "CONTINUITY CLEAR"}</span>
                </div>
              </div>
              {issue ? (
                <>
                  <div className="p-space-lg flex flex-col gap-space-md">
                    <div className="flex flex-wrap items-start justify-between gap-space-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-pink border-2 border-ink-edge flex items-center justify-center shrink-0 shadow-[2px_2px_0px_var(--c-shadow)]">
                          <span aria-hidden className="material-symbols-outlined icon-lg text-ink-fg font-black">warning</span>
                        </div>
                        <div>
                          <span className="font-mono text-xs text-ink-fg/70 font-bold uppercase block tracking-caps">TIMECODE {at(issue.at)} {"//"} SCRIPT CONTINUITY</span>
                          <h3 className="font-headline-md text-[28px] leading-tight text-ink-fg uppercase tracking-tight m-0">PLOT HOLE SPOTTED IN SCRIPT</h3>
                        </div>
                      </div>
                      <div className="rotate-[2deg] bg-pink/20 border-2 border-pink px-3 py-1 rounded shadow-[2px_2px_0px_var(--c-shadow)] flex flex-col items-center">
                        <span className="font-headline-md text-xs leading-none text-pink-fg font-black tracking-caps uppercase">RE-TAKE REQUIRED</span>
                        <span className="font-label-caps text-xs text-pink-fg font-bold tracking-caps mt-0.5">FACT-CHECK AUDIT</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md items-stretch">
                      {[
                        { icon: "mic", tone: "pink", head: "WHAT YOU SAID ON MIC", stamp: `@ ${at(issue.at)}`, sub: "VERBATIM ANSWER SNIPPET", subIcon: "graphic_eq", text: issue.said, foot: "Doesn't match your CV", footIcon: "error" },
                        { icon: "description", tone: "lime", head: "WHAT YOUR CV SCRIPT STATES", stamp: "YOUR CV", sub: "VERIFIED RESUME RECORD", subIcon: "verified_user", text: issue.cv, foot: "Found in your uploaded CV", footIcon: "check_circle" },
                      ].map((b) => {
                        const pink = b.tone === "pink";
                        return (
                          <div key={b.head} className="bg-ink text-on-surface p-space-md rounded-xl border-2 border-ink-edge shadow-[3px_3px_0px_var(--c-shadow)] flex flex-col justify-between relative overflow-hidden">
                            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border-dark">
                              <div className="flex items-center gap-2">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${pink ? "bg-pink/20 text-pink-fg border-pink/40" : "bg-lime/20 text-lime-fg border-lime/40"}`}>
                                  <span aria-hidden className="material-symbols-outlined icon-sm">{b.icon}</span>
                                </div>
                                <span className={`font-label-caps text-xs font-bold uppercase tracking-caps ${pink ? "text-pink-fg" : "text-lime-fg"}`}>{b.head}</span>
                              </div>
                              <span className={`font-mono text-xs text-ink-fg px-2 py-1 rounded font-bold uppercase tracking-caps shadow-[1px_1px_0px_var(--c-shadow)] ${pink ? "bg-pink" : "bg-lime"}`}>{b.stamp}</span>
                            </div>
                            <div className={`bg-surface-container-high/60 border p-space-md rounded-lg relative ${pink ? "border-pink/30" : "border-lime/30"}`}>
                              <div className="flex items-center gap-2 mb-2">
                                <span aria-hidden className={`material-symbols-outlined icon-sm ${pink ? "text-pink-fg" : "text-lime-fg"}`}>{b.subIcon}</span>
                                <span className={`font-label-caps text-xs uppercase tracking-caps font-bold ${pink ? "text-pink-fg" : "text-lime-fg"}`}>{b.sub}</span>
                              </div>
                              <p className="font-body-md text-xs leading-relaxed text-paper-fg m-0 font-medium">&quot;{clip(b.text, 220)}&quot;</p>
                            </div>
                            <div className="mt-3 pt-3 border-t border-border-dark flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className={`inline-flex items-center gap-1 font-semibold ${pink ? "text-pink-fg" : "text-lime-fg"}`}>
                                <span aria-hidden className="material-symbols-outlined icon-sm">{b.footIcon}</span> {b.foot}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="relative w-full border-t-2 border-dashed border-ink-edge/40 bg-paper py-1 px-4 flex items-center justify-between text-ink-fg/60 font-mono text-xs uppercase tracking-caps">
                    <span className="flex items-center gap-1">
                      <span aria-hidden className="material-symbols-outlined icon-sm rotate-90">content_cut</span> TEAR ALONG LINE • ADMIT ONE DISCREPANCY
                    </span>
                    <span className="hidden sm:inline">{sc.inconsistencies.length > 1 ? `+${sc.inconsistencies.length - 1} MORE FLAGGED` : "SCRIPT SUPERVISOR DESK"}</span>
                  </div>
                  <div className="p-space-lg pt-space-sm bg-paper/95 flex flex-col gap-space-md">
                    <div className="relative p-space-md sm:p-6 rounded-xl bg-white border-2 border-ink-edge shadow-[4px_4px_0px_var(--c-shadow)] select-none">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b-2 border-dashed border-ink-edge/20">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="px-3 py-1 bg-ink text-white-fg font-label-caps text-xs font-black uppercase tracking-caps rounded shadow-[2px_2px_0px_var(--c-shadow)] flex items-center gap-2 rotate-[-1.5deg]">
                            <span aria-hidden className="material-symbols-outlined icon-sm font-bold text-lime-fg">approval</span>
                            <span className="text-white-fg">DIRECTOR&apos;S RED-PEN AUDIT // VERDICT</span>
                          </div>
                          <span className="font-mono text-xs text-ink-fg font-black uppercase tracking-caps bg-ink/10 px-3 py-1 rounded border border-ink-edge/30">TIMECODE {at(issue.at)}</span>
                        </div>
                        <span className="font-mono text-xs text-ink-fg/80 font-bold uppercase tracking-caps">EVALUATOR: <span className="text-ink-fg font-black">NAISHA AI</span></span>
                      </div>
                      {sc.inconsistencies.map((x, i) => (
                        <div key={i} className="mt-1 p-3 rounded-lg bg-paper border-2 border-ink-edge shadow-[2px_2px_0px_var(--c-shadow)] flex items-start gap-3 mb-2 last:mb-0">
                          <div className="w-6 h-6 rounded-full bg-ink text-lime-fg flex items-center justify-center shrink-0 mt-0.5">
                            <span aria-hidden className="material-symbols-outlined icon-sm">gavel</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="font-label-caps text-xs font-black uppercase tracking-caps text-ink-fg mb-0.5">DIRECTOR&apos;S RULING {sc.inconsistencies.length > 1 ? `#${i + 1}` : ""}</span>
                            <p className="font-body-sm text-xs sm:text-sm text-ink-fg leading-snug m-0 font-bold">{x.fix}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md pt-1">
                      <span className="font-mono text-xs text-ink-fg/70 tracking-caps font-bold uppercase">OFFR-{code}</span>
                      <Link className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-space-lg py-3 bg-lime text-ink-fg font-title-md text-xs rounded-full shadow-[3px_3px_0px_var(--c-shadow)] hover:bg-primary-fixed-dim hover:-translate-y-0.5 transition-all active:scale-[0.98] border-2 border-ink-edge font-bold" href={stepHref(jobId, "resume")}>
                        <span>Fix script alignment on your resume</span>
                        <span aria-hidden className="material-symbols-outlined icon-sm font-bold">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-space-lg flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-lime border-2 border-ink-edge flex items-center justify-center shrink-0 shadow-[2px_2px_0px_var(--c-shadow)]">
                    <span aria-hidden className="material-symbols-outlined icon-lg text-ink-fg font-black">check</span>
                  </div>
                  <div>
                    <h3 className="font-headline-md text-[28px] leading-tight text-ink-fg uppercase tracking-tight m-0">NO PLOT HOLES SPOTTED</h3>
                    <p className="font-body-sm text-sm text-ink-fg/80 m-0 font-medium">Everything you said lined up with your CV.</p>
                  </div>
                </div>
              )}
            </div>

            {/* TOP 3 REHEARSAL DRILL BOARD */}
            <div data-testid="top-fixes" className="bg-lime text-ink-fg p-space-lg rounded-2xl shadow-[6px_6px_0px_var(--c-shadow)] border-2 border-ink-edge flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-ink text-lime-fg flex items-center justify-center font-bold text-xl shadow-[2px_2px_0px_var(--c-shadow)]">
                    <span aria-hidden className="material-symbols-outlined icon-md">fitness_center</span>
                  </div>
                  <div>
                    <span className="font-label-caps text-xs text-ink-fg/80 font-bold uppercase tracking-caps block">DIRECTOR&apos;S IMMEDIATE CURE</span>
                    <h3 className="font-headline-md text-xl leading-tight text-ink-fg uppercase tracking-tight m-0">TOP {Math.max(1, sc.topFixes.length)} FIXES BEFORE THE PREMIERE</h3>
                  </div>
                </div>
                <span className="bg-ink text-lime-fg font-sticker-label text-xs px-3 py-1 rounded rotate-[-2deg] uppercase shadow-[2px_2px_0px_var(--c-shadow)] font-bold tracking-caps">HIGH PRIORITY REHEARSALS</span>
              </div>
              <div className="flex flex-col gap-3">
                {sc.topFixes.length === 0 && <p className="m-0 font-body-sm text-sm text-ink-fg font-medium">No fixes this round. Keep rehearsing what worked.</p>}
                {sc.topFixes.map((f, i) => (
                  <div key={i} className="bg-paper text-ink-fg p-space-md rounded-xl border-2 border-ink-edge shadow-[3px_3px_0px_var(--c-shadow)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md transition-all hover:-translate-y-0.5">
                    <div className="flex items-start gap-space-sm min-w-0">
                      <div className="w-8 h-8 rounded-full bg-ink text-lime-fg font-display-number text-base font-black flex items-center justify-center shrink-0 shadow-[1px_1px_0px_var(--c-shadow)] mt-0.5 sm:mt-0">{i + 1}</div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-title-md text-sm font-bold text-ink-fg leading-snug m-0">{f.title}</h4>
                          {f.tag && <span className={`text-xs font-label-caps px-2 py-0.5 rounded font-bold uppercase ${FIX_TAG[i % 3]}`}>{f.tag}</span>}
                        </div>
                        <p className="font-body-sm text-xs text-ink-fg/75 mt-0.5 m-0 leading-normal">{f.why}</p>
                      </div>
                    </div>
                    <DrillButton jobId={jobId} interviewId={interview.id} index={i} drilled={!!f.drilled?.length} />
                  </div>
                ))}
              </div>
            </div>

            {/* Violet Card: Director's Cut Re-Graded Answer */}
            <div data-testid="directors-cut" className="bg-violet-deep text-ink-fg w-full p-6 rounded-2xl shadow-[6px_6px_0px_var(--c-shadow)] border-2 border-ink-edge relative overflow-hidden select-none">
              <div className="flex flex-col gap-2 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-ink text-white-fg flex items-center justify-center shrink-0 shadow-[2px_2px_0px_var(--c-shadow)] border border-ink-edge">
                      <span aria-hidden className="material-symbols-outlined icon-md text-white-fg">movie</span>
                    </div>
                    <h3 className="font-headline-md text-xl leading-tight uppercase tracking-caps text-white-fg font-bold">DIRECTOR&apos;S CUT: SCENE-BY-SCENE STORYBOARD</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="bg-gold text-ink-fg font-sticker-label text-xs px-3 py-1 rounded rotate-[-2deg] uppercase shadow-[2px_2px_0px_var(--c-shadow)] font-bold border border-ink-edge">FILM STRIP</span>
                    <span className="bg-lime text-ink-fg font-sticker-label text-xs px-3 py-1 rounded rotate-[2deg] uppercase shadow-[2px_2px_0px_var(--c-shadow)] font-bold border border-ink-edge">SCENE REEL 01–{String(Math.max(1, frames.length)).padStart(2, "0")}</span>
                  </div>
                </div>
                <p className="font-body-md text-xs text-white-fg/90 leading-snug font-medium m-0">Key moments from your round, and up to two answers re-cut using only facts you gave.</p>
              </div>
              <div className="w-full bg-white text-ink-fg rounded-xl border-2 border-ink-edge shadow-[4px_4px_0px_var(--c-shadow)] overflow-hidden flex flex-col">
                <div className="bg-white px-3 sm:px-6 py-3 flex items-center justify-between border-b-2 border-ink-edge overflow-hidden select-none">
                  {sprockets}
                  <div className="flex items-center justify-center gap-2 px-2 overflow-hidden">
                    <span aria-hidden className="material-symbols-outlined text-ink-fg icon-sm font-bold shrink-0 hidden sm:inline">camera_roll</span>
                    <span className="font-mono text-xs text-ink-fg uppercase tracking-caps font-black truncate text-center">EASTMAN 35MM SAFETY FILM • NAISHA DIRECTS • SOUND: SYNC 48KHZ</span>
                  </div>
                  {sprockets}
                </div>
                <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                  {frames.length === 0 && <p className="m-0 text-sm font-medium md:col-span-2">Answer a few more questions next time and Naisha will cut a storyboard.</p>}
                  {frames.map((f, i) => {
                    const c = frameCls[f.tone];
                    const t = TONE[f.tone];
                    return (
                      <div key={i} className={`bg-ink text-white-fg rounded-xl border-2 border-ink-edge p-4 flex flex-col justify-between ${c.hover} shadow-[3px_3px_0px_var(--c-shadow)] hover:-translate-y-0.5 transition-all duration-fast select-none${frames.length % 2 === 1 && i === frames.length - 1 ? " md:col-span-2" : ""}`}>
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-dark">
                            <div className="flex items-center gap-2">
                              <span className={`font-label-caps text-xs ${c.tag} text-ink-fg px-2 py-1 rounded font-black uppercase tracking-caps border border-ink-edge shadow-[1px_1px_0px_var(--c-shadow)]`}>FRAME #{String(i + 1).padStart(2, "0")}</span>
                              <span className="font-mono text-xs text-on-surface-variant font-bold">REC {at(f.at)}</span>
                            </div>
                            <span className={`font-mono text-xs border px-2 py-1 rounded font-bold uppercase ${c.badge}`}>{f.badge}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span aria-hidden className={`material-symbols-outlined icon-sm ${t.text} font-bold`}>{f.icon}</span>
                            <h4 className="font-title-md text-xs font-bold text-white-fg m-0">{f.title}</h4>
                          </div>
                          <div className="bg-card-dark p-3 rounded-lg border border-border-dark text-xs text-white-fg">{f.body}</div>
                          <div className={`bg-card-dark p-3 rounded-lg border-2 ${c.noteBorder} flex items-start gap-2 text-xs`}>
                            <span aria-hidden className={`material-symbols-outlined icon-sm ${t.text} font-bold shrink-0 mt-0.5`}>{f.noteIcon}</span>
                            <div className="flex flex-col">
                              <span className={`font-label-caps text-xs uppercase tracking-caps ${t.text} font-bold`}>{f.noteLabel}</span>
                              <p className="text-white-fg m-0 font-medium text-xs leading-snug">{f.note}</p>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 pt-2 border-t border-border-dark flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-on-surface-variant text-xs font-semibold">Scene {String(i + 1).padStart(2, "0")} · {f.tag}</span>
                          {f.copy && (
                            <StitchCopy className="inline-flex items-center gap-2 px-3 py-1 bg-lime text-ink-fg hover:bg-primary-fixed-dim text-xs font-bold rounded-lg shadow-[1px_1px_0px_var(--c-shadow)] border border-ink-edge transition-all" text={f.copy} label="Adopt Script: copy the stronger take">
                              <span aria-hidden className="material-symbols-outlined icon-sm font-bold">movie_filter</span>
                              <span>Adopt Script</span>
                            </StitchCopy>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="bg-white px-3 sm:px-6 py-3 flex items-center justify-between border-t-2 border-ink-edge overflow-hidden select-none">
                  {sprockets}
                  <div className="flex items-center justify-center gap-2 px-2 overflow-hidden">
                    <span className="font-mono text-xs text-ink-fg uppercase tracking-caps font-black truncate text-center">
                      {frames.length} FRAMES LOGGED • OFFERAZI ARCHIVES {code}
                    </span>
                  </div>
                  {sprockets}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-white-fg">
                <span aria-hidden className="material-symbols-outlined text-white-fg icon-md shrink-0 font-bold">campaign</span>
                <p className="font-body-sm text-xs text-white-fg leading-snug m-0 font-semibold">
                  <strong className="font-label-caps text-white-fg tracking-caps uppercase font-black">DIRECTOR&apos;S RULE:</strong> &quot;Clarity is charisma. Never use five words when a number does the talking.&quot;
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM WORKSPACE FOOTER */}
      <StepNav
        jobId={jobId}
        next={next}
        middle={
          <>
            <span aria-hidden className="inline-block w-2 h-2 rounded-full bg-lime"></span>
            <span className="font-semibold text-on-surface">
              Round {round} {roundName} Mock Complete
            </span>
            <span>• 7 dimensions scored</span>
          </>
        }
      />
    </div>
  );
}
