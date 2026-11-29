import type { Metadata } from "next";
import Link from "next/link";
import { loadStep, stepTitle } from "@/lib/data";
import { STEPS, STEP_META, nextUnfinished, premiereLabel, stepHref } from "@/lib/steps";
import { readChoices, type MissingSkill } from "@/lib/resume-core";
import { createClient } from "@/lib/supabase/server";
import { readScorecard } from "@/lib/interview-server";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Overview") };
}

const IST = "Asia/Kolkata";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: IST }).format(new Date()));
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  return "Evening";
}

/* Stitch 06 card headline shadow, copied verbatim. */
const CARD_TEXT_STYLE = {
  textShadow: "rgba(15, 18, 16, 0.6) 0px 2px 4px, rgba(15, 18, 16, 0.8) 0px 1px 2px",
  WebkitTextStroke: "0.5px rgba(15, 18, 16, 0.4)",
} as const;

export default async function OverviewPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "overview");
  const { job, readiness, progress, scorecardUnlocked } = ctx;
  const first = (ctx.profile.full_name || "Star").split(" ")[0];
  const next = nextUnfinished(progress, scorecardUnlocked);
  const premiere = premiereLabel(job.interview_date);
  const roundsDone = Number(ctx.round1Done) + Number(ctx.round2Done);
  const company = job.company_name || "the company";

  const now = new Date();
  const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: IST }).format(now);
  const shortDay = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: IST }).format(now).toUpperCase();
  const clock = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: IST }).format(now);

  const supabase = await createClient();
  const { data: bank } = await supabase.from("questions").select("id, practised, weak").eq("job_id", jobId).order("sort", { ascending: true });
  const questions = bank ?? [];
  const practised = questions.filter((q) => q.practised).length;
  const totalQuestions = questions.length;
  const deficit = totalQuestions - practised;
  const weakQuestions = questions.filter((q) => q.weak);
  const questionsHref = weakQuestions[0] ? `${stepHref(jobId, "questions")}?q=${weakQuestions[0].id}` : stepHref(jobId, "questions");
  const { data: resume } = await supabase
    .from("resume_results")
    .select("status, ats_before, ats_after, missing_skills, accepted, rejected, answers, skill_choices")
    .eq("job_id", jobId)
    .maybeSingle();
  const tailored = resume?.status === "done";
  const skillChoices = resume ? readChoices(resume).skills : {};
  const weak = tailored ? ((resume.missing_skills ?? []) as unknown as MissingSkill[]).filter((m) => skillChoices[m.skill] !== "have") : [];
  const weakSpots = tailored ? weak.length : null;
  const atsBefore = resume?.ats_before ?? 0;
  const atsAfter = resume?.ats_after ?? 0;

  const verdict =
    readiness.percent >= 80
      ? { big: "BLOCKBUSTER", small: "CRITICS LOVE IT" }
      : readiness.percent >= 40
        ? { big: "SEMI-HIT", small: "CRITICALLY MIXED" }
        : { big: "IN PRODUCTION", small: "NOT YET RELEASED" };
  const nextIndex = STEPS.indexOf(next) + 1;

  // Latest scored mock round: the same stored overall the scorecard and receipt show.
  const lastRound = ctx.completedInterviews[0] ?? null;
  const { data: scRow } = lastRound ? await supabase.from("scorecards").select("*").eq("interview_id", lastRound.id).maybeSingle() : { data: null };
  const sc = scRow ? readScorecard(scRow) : null;
  const dimScore = (key: string) => sc?.dimensions.find((d) => d.key === key)?.score ?? null;
  const toneOf = (v: number | null) => (v === null ? { t: "text-outline", b: "bg-outline" } : v >= 7 ? { t: "text-lime-fg", b: "bg-lime" } : v >= 6 ? { t: "text-gold-fg", b: "bg-gold" } : { t: "text-pink-fg", b: "bg-pink" });
  const bars = [
    { k: "CONTENT", key: "content" },
    { k: "STRUCTURE", key: "structure" },
    { k: "CLARITY", key: "clarity" },
    { k: "DELIVERY", key: "delivery" },
    { k: "INTEL", key: "company_knowledge" },
  ].map((b) => ({ k: b.k, v: dimScore(b.key), ...toneOf(dimScore(b.key)) }));

  return (
    <div className="flex flex-col w-full">
      <div className="w-full max-w-content mx-auto flex flex-col gap-space-lg pb-16">
        {/* 1. GREETING & HEADER */}
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 mb-2">
          <div className="flex flex-col gap-2 max-w-reading">
            <div className="flex items-center gap-2">
              <span aria-hidden className="inline-block w-2.5 h-2.5 rounded-full bg-lime animate-pulse"></span>
              <span className="font-label-caps text-label-caps uppercase text-outline tracking-caps">{sc ? "Your data" : "No mock round yet"} · {weekday} · Live Telemetry</span>
            </div>
            <h1 className="font-display-hero text-h1 text-primary-fg uppercase tracking-wide">
              {greeting()}, {first}. Cameras are on you.
            </h1>
            <div className="flex flex-col items-start sm:flex-row sm:items-center gap-2 pt-1">
              <span className="font-sticker-label text-sticker-label bg-surface-container-high border border-border-dark text-lime-fg px-3 py-1 rounded font-bold uppercase tracking-caps">{company}</span>
              <span aria-hidden className="hidden sm:inline text-outline text-xs">•</span>
              <p className="font-body-md text-body-md text-on-surface-variant font-medium">
                {job.role_title || "Role"} track · Round {ctx.round1Done ? 2 : 1} Simulation
              </p>
            </div>
          </div>
          {/* Hero Filmi Tilted Badge */}
          <div className="relative self-start sm:self-auto">
            <div className="inline-flex items-center gap-2 bg-gold text-ink-fg font-sticker-label text-base px-4 py-2 rounded shadow-[3px_3px_0_0_var(--c-shadow)] rotate-2 hover:rotate-0 transition-transform cursor-pointer select-none border border-black-edge">
              <span aria-hidden className="material-symbols-outlined icon-md">stars</span>
              <span className="tracking-caps uppercase">{premiere ?? "Premiere date not set"}</span>
            </div>
          </div>
        </div>

        {/* 2. HERO CINEMA TICKET / BOX-OFFICE REPORT CARD */}
        <div className="relative bg-paper text-ink-fg rounded-xl border-2 border-black-edge shadow-[0_8px_24px_rgba(0,0,0,0.45)] overflow-hidden mb-6">
          <div className="pointer-events-none absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black-edge z-20 shadow-inner" aria-hidden="true"></div>
          <div className="pointer-events-none absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black-edge z-20 shadow-inner" aria-hidden="true"></div>
          <div className="hidden md:block pointer-events-none absolute left-[68%] -top-3 -translate-x-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black-edge z-20 shadow-inner" aria-hidden="true"></div>
          <div className="hidden md:block pointer-events-none absolute left-[68%] -bottom-3 -translate-x-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black-edge z-20 shadow-inner" aria-hidden="true"></div>
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(var(--c-bg) 0.75px, transparent 0.75px)", backgroundSize: "10px 10px" }}></div>

          <div className="relative flex flex-col md:flex-row w-full z-10">
            {/* Left Main Ticket Body */}
            <div className="flex-1 flex flex-col justify-between p-6 sm:p-6 md:border-r border-dashed border-ink-edge/25 gap-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink-edge/20 pb-3 font-mono text-xs text-ink-fg/75">
                <div className="flex items-center gap-2">
                  <span className="font-sticker-label text-xs bg-ink text-gold-fg px-3 py-1 rounded font-bold uppercase tracking-caps border border-black-edge shadow-[1px_1px_0_0_var(--c-shadow)]">ADMIT ONE</span>
                  <span className="font-label-caps text-label-caps font-bold tracking-caps text-ink-fg uppercase">OFFERAZI CINEMA PASS // BOX OFFICE</span>
                </div>
                <div className="flex items-center gap-2">
                  <span aria-hidden className="material-symbols-outlined text-gold-fg icon-sm">star</span>
                  <span className="font-mono text-xs uppercase tracking-caps font-semibold">DATE: {shortDay} · {clock} IST</span>
                </div>
              </div>

              {/* Score & Readiness Section */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-baseline gap-4">
                  <span
                    className="font-display-hero text-7xl sm:text-7xl leading-none text-ink-fg font-normal tracking-tight"
                    style={{ textShadow: "rgba(0, 0, 0, 0.15) 2px 2px 0px" }}
                    data-testid="overview-readiness"
                  >
                    {readiness.percent}%
                  </span>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-sticker-label text-sm bg-pink-deep text-primary-fg px-2 py-1 rounded uppercase font-bold tracking-caps border border-black-edge shadow-[1px_1px_0_0_var(--c-shadow)] -rotate-1">OVERALL READINESS</span>
                    </div>
                    <span className="font-body-sm text-xs text-ink-fg/70 font-semibold pt-1" data-testid="overview-mock">
                      {sc && lastRound ? (
                        <>
                          Last mock: Round {lastRound.round} · <span className="font-bold text-ink-fg" data-testid="overview-overall">{sc.overall.toFixed(1)}</span>/10 · {sc.verdict}
                        </>
                      ) : (
                        "No mock round scored yet"
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="inline-flex items-center gap-1 bg-ink text-lime-fg text-xs font-mono font-bold px-3 py-1 rounded border border-black-edge shadow-[1px_1px_0_0_var(--c-shadow)]">
                    <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse"></span>LIVE CALC
                  </span>
                </div>
              </div>

              {/* Critic Review Box */}
              <div className="bg-ink text-paper-fg rounded-xl p-4 sm:p-4 border border-black-edge shadow-[2px_2px_0_0_var(--c-shadow)]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-sticker-label text-xs text-gold-fg tracking-caps uppercase font-bold">ARCHETYPE: {sc ? sc.archetype.toUpperCase() : "AWAITING YOUR FIRST TAKE"}</span>
                  <span className="font-label-caps text-xs bg-white/10 text-primary-fg px-2 py-1 rounded uppercase font-mono">CRITIC TAKE</span>
                </div>
                <p className="font-body-md text-sm text-paper-fg/90 leading-snug">
                  {sc
                    ? `${sc.headline.charAt(0)}${sc.headline.slice(1).toLowerCase()} ${sc.topFixes[0] ? `First fix: ${sc.topFixes[0].title}.` : ""}`
                    : practised === 0
                    ? "No takes scored yet. Practise a few questions and Naisha will tell you where you're strong and where you wobble."
                    : `${practised} answer${practised === 1 ? "" : "s"} scored so far. ${weakQuestions.length === 0 ? "No weak spots flagged. Keep the streak going." : `Naisha flagged ${weakQuestions.length} weak spot${weakQuestions.length === 1 ? "" : "s"} to re-shoot.`}`}
                </p>
              </div>

              {/* 5 Dimension Telemetry Bars (from the latest scored mock round) */}
              <div className="flex flex-col gap-2 pt-1">
                <span className="font-label-caps text-xs text-ink-fg/70 font-bold uppercase tracking-caps">Telemetry Dimensions{sc ? "" : " · after your first mock round"}</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
                  {bars.map((bar, i) => (
                    <div key={bar.k} className={"flex flex-col gap-1 bg-ink/5 p-2 rounded border border-ink-edge/10" + (i === 4 ? " col-span-2 sm:col-span-1" : "")}>
                      <div className="flex items-center justify-between text-xs font-mono font-bold text-ink-fg">
                        <span>{bar.k}</span>
                        <span className={`${bar.t} bg-ink px-1 rounded text-xs`}>{bar.v === null ? "—" : `${bar.v}/10`}</span>
                      </div>
                      <div aria-hidden className="w-full bg-ink/15 h-1.5 rounded-full overflow-hidden">
                        <div className={`${bar.b} h-full rounded-full`} style={{ width: `${(bar.v ?? 0) * 10}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Tear-off Stub */}
            <div className="md:w-[32%] flex flex-col justify-between p-6 sm:p-6 bg-paper/60 gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-sticker-label text-xs bg-gold text-ink-fg px-2 py-1 rounded font-bold uppercase border border-black-edge shadow-[1px_1px_0_0_var(--c-shadow)]">PREMIERE PASS</span>
                  <span className="font-mono text-xs uppercase tracking-caps text-ink-fg/60 font-semibold">SEC: A · SEAT: 01</span>
                </div>
                <div aria-hidden className="flex items-center gap-2 pt-1 text-ink-fg/75">
                  <span className="tracking-widest font-mono text-xs font-bold opacity-80 leading-none select-none">|| | |||| | ||||| |||</span>
                </div>
                <span className="font-mono text-xs text-ink-fg/60 uppercase tracking-caps font-semibold">OFFR-RD{ctx.round1Done ? 2 : 1}-{jobId.slice(0, 4).toUpperCase()}{" // BOXOFFICE-RECORD"}</span>
              </div>

              <div className="flex flex-col items-center justify-center py-2">
                <div className="border-2 border-dashed border-pink px-4 py-2 rounded-lg -rotate-3 hover:rotate-0 transition-transform cursor-pointer shadow-[2px_2px_0_0_rgba(0,0,0,0.1)]">
                  <span className="font-display-hero text-headline-md text-pink-fg leading-none tracking-wide uppercase block text-center">{verdict.big}</span>
                  <span className="font-mono text-xs text-pink-fg tracking-caps block text-center uppercase font-bold">{verdict.small}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  href={stepHref(jobId, next)}
                  className="w-full flex items-center justify-center gap-2 bg-lime hover:bg-lime/90 text-ink-fg font-body-sm text-sm font-bold py-3 px-3 rounded-lg shadow-[2px_2px_0_0_var(--c-shadow)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer border border-black-edge"
                >
                  <span>Continue: {STEP_META[next].label}</span>
                  <span aria-hidden className="material-symbols-outlined icon-sm">arrow_forward</span>
                </Link>
                <Link
                  href={stepHref(jobId, "interview")}
                  className="w-full flex items-center justify-center gap-2 bg-ink hover:bg-black text-paper-fg font-body-sm text-xs font-bold h-control-sm tap-target px-3 rounded-full shadow-[1px_1px_0_0_var(--c-shadow)] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer border border-black-edge"
                >
                  <span aria-hidden className="material-symbols-outlined text-gold-fg icon-sm">replay</span>
                  <span>Rehearse Scene</span>
                </Link>
                <span className="font-mono text-xs text-ink-fg/60 uppercase tracking-caps text-center font-semibold pt-1">
                  Next: Step {nextIndex} of {STEPS.length} · {STEP_META[next].title}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* DIRECTOR ROAST strip */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-3 bg-surface-container-high border border-border-dark px-4 py-3 rounded-xl shadow-[2px_2px_0_0_var(--c-shadow)] overflow-hidden">
          <div className="flex flex-col items-start md:flex-row md:items-center gap-3 min-w-0 w-full md:w-auto flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <span aria-hidden className="w-2 h-2 rounded-full bg-pink animate-pulse"></span>
              <span className="font-sticker-label text-xs bg-gold text-ink-fg px-2 py-1 rounded font-bold uppercase tracking-caps border border-black-edge shadow-[1px_1px_0_0_var(--c-shadow)] -rotate-1 leading-none">DIRECTOR ROAST</span>
            </div>
            <div className="flex items-start md:items-center gap-2 min-w-0 font-body-sm text-sm text-on-surface leading-snug">
              <span aria-hidden className="material-symbols-outlined text-gold-fg icon-sm shrink-0">campaign</span>
              <span className="min-w-0">
                {totalQuestions === 0 ? (
                  <>“No script yet. Write your questions and start rehearsing, star.”</>
                ) : (
                  <>
                    “You&apos;ve rehearsed <span className="text-lime-fg font-bold">{practised} question{practised === 1 ? "" : "s"}</span>. {company} could ask <span className="text-pink-bright-fg font-bold">{totalQuestions}</span> — that’s a <strong className="text-pink-bright-fg">{deficit}-scene deficit</strong>, star.”
                  </>
                )}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs bg-ink/60 text-outline border border-border-dark px-2 py-1 rounded uppercase tracking-caps hidden sm:inline-block">
              DEFICIT: -{deficit}
            </span>
            <Link
              href={stepHref(jobId, "questions")}
              className="tap-target inline-flex h-control-sm items-center gap-2 bg-lime hover:bg-lime/90 text-ink-fg font-body-sm text-xs font-bold px-4 rounded-full shadow-[1px_1px_0_0_var(--c-shadow)] hover:-translate-y-0.5 transition-all cursor-pointer border border-black-edge"
            >
              <span>{totalQuestions ? `View ${totalQuestions} Questions` : "Write Questions"}</span>
              <span aria-hidden className="material-symbols-outlined icon-sm">arrow_forward</span>
            </Link>
          </div>
        </div>

        {/* 4. 2x2 GRID OF FLAT COLOUR CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md w-full">
          {/* Card 1: Pink */}
          <Link
            href={stepHref(jobId, "resume")}
            className="group relative flex flex-col justify-between bg-pink text-ink-fg rounded-xl p-6 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_var(--c-shadow)] hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] hover:-rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_var(--c-shadow)] transition-all cursor-pointer border border-black-edge overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-ink-edge/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-caps text-ink-fg font-bold">PLOT HOLES SPOTTED</span>
              <div aria-hidden className="w-6 h-6 rounded-full bg-ink/10 flex items-center justify-center text-ink-fg transition-transform group-hover:rotate-12">
                <span className="material-symbols-outlined icon-md">warning</span>
              </div>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="font-headline-md text-headline-md sm:text-3xl leading-tight uppercase tracking-tight font-normal text-primary-fg" style={CARD_TEXT_STYLE}>
                {weakSpots === null ? (
                  "RÉSUMÉ NOT SCANNED YET."
                ) : (
                  <>
                    <span data-testid="overview-card-warning">{weakSpots}</span> WEAK SPOT{weakSpots === 1 ? "" : "S"}. {weakSpots > 0 ? "STILL IGNORING?" : "CLEAN TAKE."}
                  </>
                )}
              </div>
              <p className="font-body-md text-body-md text-ink-fg/90 font-medium leading-snug">
                {weakSpots === null
                  ? "Tailor your résumé to find the JD skills your CV doesn't show."
                  : weak.length > 0
                    ? `${weak.slice(0, 2).map((w) => w.skill).join(" & ")} flagged as shaky.`
                    : "Every JD skill shows up on your CV."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-ink text-primary-fg group-hover:bg-black/90 px-4 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>{weakSpots === null ? "Tailor my résumé" : "Drill them"}</span>
                <span aria-hidden className="material-symbols-outlined icon-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-xs text-ink-fg font-semibold uppercase tracking-caps">
                CRITICALITY: {weakSpots === null ? "UNKNOWN" : weakSpots >= 3 ? "HIGH" : weakSpots > 0 ? "MEDIUM" : "LOW"}
              </span>
            </div>
          </Link>

          {/* Card 2: Gold */}
          <Link
            href={stepHref(jobId, "resume")}
            className="group relative flex flex-col justify-between bg-gold text-ink-fg rounded-xl p-6 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_var(--c-shadow)] hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] hover:rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_var(--c-shadow)] transition-all cursor-pointer border border-black-edge overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-ink-edge/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-caps text-ink-fg font-bold">RÉSUMÉ GLOW-UP</span>
              <span className="font-sticker-label text-sticker-label bg-ink text-gold-fg px-2 py-1 rounded -rotate-2 group-hover:rotate-0 uppercase tracking-caps font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.3)] transition-transform">
                {tailored ? "VERIFIED" : "PENDING"}
              </span>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <span className="font-display-hero text-display-number sm:text-5xl leading-none tracking-tight font-extrabold text-primary-fg" style={CARD_TEXT_STYLE}>
                  {tailored ? (
                    <>
                      {atsBefore} → <span data-testid="overview-card-fact_check">{atsAfter}</span>
                    </>
                  ) : (
                    "– → –"
                  )}
                </span>
                <span className="font-sticker-label text-sticker-label bg-ink text-lime-fg px-2 py-1 rounded font-bold uppercase tracking-caps shadow-[0_2px_0_0_rgba(0,0,0,0.2)] transition-transform group-hover:scale-105">
                  {tailored ? `${atsAfter - atsBefore >= 0 ? "+" : ""}${atsAfter - atsBefore} PTS` : "NOT TAILORED"}
                </span>
              </div>
              <p className="font-body-md text-body-md text-ink-fg/90 font-semibold leading-snug">
                {tailored ? `ATS score, after edits for ${company} keywords` : "ATS score appears once your résumé is tailored"}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-ink text-primary-fg group-hover:bg-black/90 px-4 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>Open résumé</span>
                <span aria-hidden className="material-symbols-outlined icon-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-xs text-ink-fg/70 font-semibold uppercase tracking-caps">ATS MATCH: {tailored ? `${atsAfter}%` : "–"}</span>
            </div>
          </Link>

          {/* Card 3: Violet */}
          <Link
            href={stepHref(jobId, "interview")}
            className="group relative flex flex-col justify-between bg-violet-deep text-primary-fg rounded-xl p-6 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_var(--c-shadow)] hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] hover:-rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_var(--c-shadow)] transition-all cursor-pointer border border-black-edge overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-white-edge/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-caps text-primary-fg font-bold">INTERVAL CHECK</span>
              <div aria-hidden className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-primary-fg transition-transform group-hover:rotate-12">
                <span className="material-symbols-outlined icon-md">videocam</span>
              </div>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="font-headline-md text-headline-md sm:text-3xl leading-tight text-primary-fg uppercase tracking-tight font-normal" style={CARD_TEXT_STYLE}>
                {roundsDone} OF 2 MOCK ROUNDS DONE
              </div>
              <p className="font-body-md text-body-md text-primary-fg font-medium leading-snug">
                {roundsDone === 2 ? "Both rounds done. Retake any time to sharpen the scene." : "AI interviewer Naisha is waiting. Cold feet don’t clear rounds."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-ink text-lime-fg group-hover:bg-black/90 px-4 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>Face Naisha</span>
                <span aria-hidden className="material-symbols-outlined icon-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-xs text-primary-fg font-semibold uppercase tracking-caps">REQUIRED SIM</span>
            </div>
          </Link>

          {/* Card 4: Lime. Goes straight to the first weak spot when there is one. */}
          <Link
            href={questionsHref}
            data-testid="questions-card"
            className="group relative flex flex-col justify-between bg-lime text-ink-fg rounded-xl p-6 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_var(--c-shadow)] hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] hover:rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_var(--c-shadow)] transition-all cursor-pointer border border-black-edge overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-ink-edge/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-caps text-ink-fg font-bold">LEAKED SCRIPT</span>
              <div aria-hidden className="w-6 h-6 rounded-full bg-ink/10 flex items-center justify-center text-ink-fg transition-transform group-hover:rotate-12">
                <span className="material-symbols-outlined icon-md">quickreply</span>
              </div>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="font-headline-md text-headline-md sm:text-3xl leading-tight uppercase tracking-tight font-normal text-primary-fg" style={CARD_TEXT_STYLE}>
                {weakQuestions.length > 0 ? `${weakQuestions.length} WEAK SPOT${weakQuestions.length === 1 ? "" : "S"} TO RE-SHOOT` : totalQuestions > 0 ? `${totalQuestions} QUESTIONS THEY COULD ASK` : "40 QUESTIONS TO WRITE"}
              </div>
              <p className="font-body-md text-body-md text-ink-fg/90 font-medium leading-snug">
                {totalQuestions === 0
                  ? `Likely ${company} questions from the job post, your CV and their website.`
                  : `${practised} of ${totalQuestions} practised. ${weakQuestions.length > 0 ? "Answers under 6/10 land here until you beat them." : "Likely questions, not leaked ones."}`}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
              <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 bg-ink text-primary-fg group-hover:bg-black/90 px-4 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>{weakQuestions.length > 0 ? "Fix the first one" : totalQuestions > 0 ? "See them" : "Write them"}</span>
                <span aria-hidden className="material-symbols-outlined icon-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-xs text-ink-fg/70 font-semibold uppercase tracking-caps">WEAK-SPOT LOOP</span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
