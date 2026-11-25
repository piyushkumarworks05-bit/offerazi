import type { Metadata } from "next";
import Link from "next/link";
import { loadStep, stepTitle } from "@/lib/data";
import { STEPS, STEP_META, nextUnfinished, premiereLabel, stepHref } from "@/lib/steps";
import { readChoices, type MissingSkill } from "@/lib/resume-core";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <div className="flex flex-col w-full">
      <div className="w-full max-w-[1040px] mx-auto flex flex-col gap-space-lg pb-16">
        {/* 1. GREETING & HEADER */}
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 mb-2">
          <div className="flex flex-col gap-2 max-w-[680px]">
            <div className="flex items-center gap-2">
              <span aria-hidden className="inline-block w-2.5 h-2.5 rounded-full bg-lime animate-pulse"></span>
              <span className="font-label-caps text-label-caps uppercase text-outline tracking-widest">Sample data · {weekday} · Live Telemetry</span>
            </div>
            <h1 className="font-display-hero text-headline-lg sm:text-[52px] sm:leading-[56px] text-primary uppercase tracking-wide">
              {greeting()}, {first}. Cameras are on you.
            </h1>
            <div className="flex items-center gap-2 pt-1">
              <span className="font-sticker-label text-sticker-label bg-surface-container-high border border-border-dark text-lime px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">{company}</span>
              <span aria-hidden className="text-outline text-xs">•</span>
              <p className="font-body-md text-body-md text-on-surface-variant font-medium">
                {job.role_title || "Role"} track · Round {ctx.round1Done ? 2 : 1} Simulation
              </p>
            </div>
          </div>
          {/* Hero Filmi Tilted Badge */}
          <div className="relative self-start sm:self-auto">
            <div className="inline-flex items-center gap-2 bg-gold text-ink font-sticker-label text-[15px] px-4 py-2 rounded shadow-[3px_3px_0_0_#000000] rotate-2 hover:rotate-0 transition-transform cursor-pointer select-none border border-black">
              <span aria-hidden className="material-symbols-outlined text-[18px]">stars</span>
              <span className="tracking-wider uppercase">{premiere ?? "Premiere date not set"}</span>
            </div>
          </div>
        </div>

        {/* 2. HERO CINEMA TICKET / BOX-OFFICE REPORT CARD */}
        <div className="relative bg-paper text-ink rounded-xl border-2 border-black shadow-[0_8px_24px_rgba(0,0,0,0.45)] overflow-hidden mb-6">
          <div className="pointer-events-none absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black z-20 shadow-inner" aria-hidden="true"></div>
          <div className="pointer-events-none absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black z-20 shadow-inner" aria-hidden="true"></div>
          <div className="hidden md:block pointer-events-none absolute left-[68%] -top-3 -translate-x-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black z-20 shadow-inner" aria-hidden="true"></div>
          <div className="hidden md:block pointer-events-none absolute left-[68%] -bottom-3 -translate-x-1/2 w-6 h-6 rounded-full bg-ink border-2 border-black z-20 shadow-inner" aria-hidden="true"></div>
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(#0F1210 0.75px, transparent 0.75px)", backgroundSize: "10px 10px" }}></div>

          <div className="relative flex flex-col md:flex-row w-full z-10">
            {/* Left Main Ticket Body */}
            <div className="flex-1 flex flex-col justify-between p-5 sm:p-6 md:border-r border-dashed border-ink/25 gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-ink/20 pb-3 font-mono text-[11px] text-ink/75">
                <div className="flex items-center gap-2">
                  <span className="font-sticker-label text-[11px] bg-ink text-gold px-2.5 py-0.5 rounded font-bold uppercase tracking-wider border border-black shadow-[1px_1px_0_0_#000000]">ADMIT ONE</span>
                  <span className="font-label-caps text-label-caps font-bold tracking-widest text-ink uppercase">OFFERAZI CINEMA PASS // BOX OFFICE</span>
                </div>
                <div className="flex items-center gap-2">
                  <span aria-hidden className="material-symbols-outlined text-gold text-[16px]">star</span>
                  <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">DATE: {shortDay} · {clock} IST</span>
                </div>
              </div>

              {/* Score & Readiness Section */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-baseline gap-4">
                  <span
                    className="font-display-hero text-[64px] sm:text-[76px] leading-none text-ink font-normal tracking-tight"
                    style={{ textShadow: "rgba(0, 0, 0, 0.15) 2px 2px 0px" }}
                    data-testid="overview-readiness"
                  >
                    {readiness.percent}%
                  </span>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-sticker-label text-[13px] bg-pink text-primary px-2 py-0.5 rounded uppercase font-bold tracking-wide border border-black shadow-[1px_1px_0_0_#000000] -rotate-1">OVERALL READINESS</span>
                    </div>
                    <span className="font-body-sm text-[12px] text-ink/70 font-semibold pt-1">Round {ctx.round1Done ? 2 : 1} Role Mock Telemetry</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <span className="inline-flex items-center gap-1 bg-ink text-lime text-[11px] font-mono font-bold px-2.5 py-1 rounded border border-black shadow-[1px_1px_0_0_#000000]">
                    <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse"></span>LIVE CALC
                  </span>
                </div>
              </div>

              {/* Critic Review Box (sample until mock rounds are scored) */}
              <div className="bg-ink text-paper rounded-xl p-3.5 sm:p-4 border border-black shadow-[2px_2px_0_0_#000000]">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-sticker-label text-[12px] text-gold tracking-wider uppercase font-bold">ARCHETYPE: MAIN CHARACTER, SIDE-QUEST WALLET</span>
                  <span className="font-label-caps text-[9px] bg-white/10 text-primary px-1.5 py-0.5 rounded uppercase font-mono">CRITIC TAKE</span>
                </div>
                <p className="font-body-md text-[13px] text-paper/90 leading-snug">
                  {practised === 0
                    ? "No takes scored yet. Practise a few questions and Naisha will tell you where you're strong and where you wobble."
                    : `${practised} answer${practised === 1 ? "" : "s"} scored so far. ${weakQuestions.length === 0 ? "No weak spots flagged. Keep the streak going." : `Naisha flagged ${weakQuestions.length} weak spot${weakQuestions.length === 1 ? "" : "s"} to re-shoot.`}`}
                </p>
              </div>

              {/* 5 Dimension Telemetry Bars (sample) */}
              <div className="flex flex-col gap-2 pt-1">
                <span className="font-label-caps text-[10px] text-ink/70 font-bold uppercase tracking-wider">Telemetry Dimensions</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { k: "CONTENT", v: 7, t: "text-lime", b: "bg-lime" },
                    { k: "STRUCTURE", v: 5, t: "text-pink", b: "bg-pink" },
                    { k: "CLARITY", v: 7, t: "text-lime", b: "bg-lime" },
                    { k: "DELIVERY", v: 6, t: "text-gold", b: "bg-gold" },
                    { k: "INTEL", v: 5, t: "text-pink", b: "bg-pink" },
                  ].map((bar, i) => (
                    <div key={bar.k} className={"flex flex-col gap-1 bg-ink/5 p-2 rounded border border-ink/10" + (i === 4 ? " col-span-2 sm:col-span-1" : "")}>
                      <div className="flex items-center justify-between text-[10px] font-mono font-bold text-ink">
                        <span>{bar.k}</span>
                        <span className={`${bar.t} bg-ink px-1 rounded text-[9px]`}>{bar.v}/10</span>
                      </div>
                      <div aria-hidden className="w-full bg-ink/15 h-1.5 rounded-full overflow-hidden">
                        <div className={`${bar.b} h-full rounded-full`} style={{ width: `${bar.v * 10}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Tear-off Stub */}
            <div className="md:w-[32%] flex flex-col justify-between p-5 sm:p-6 bg-paper/60 gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-sticker-label text-[11px] bg-gold text-ink px-2 py-0.5 rounded font-bold uppercase border border-black shadow-[1px_1px_0_0_#000000]">PREMIERE PASS</span>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-ink/60 font-semibold">SEC: A · SEAT: 01</span>
                </div>
                <div aria-hidden className="flex items-center gap-2 pt-1 text-ink/75">
                  <span className="tracking-widest font-mono text-[12px] font-bold opacity-80 leading-none select-none">|| | |||| | ||||| |||</span>
                </div>
                <span className="font-mono text-[9px] text-ink/60 uppercase tracking-widest font-semibold">OFFR-RD{ctx.round1Done ? 2 : 1}-{jobId.slice(0, 4).toUpperCase()}{" // BOXOFFICE-RECORD"}</span>
              </div>

              <div className="flex flex-col items-center justify-center py-2">
                <div className="border-2 border-dashed border-pink px-4 py-2 rounded-lg -rotate-3 hover:rotate-0 transition-transform cursor-pointer shadow-[2px_2px_0_0_rgba(0,0,0,0.1)]">
                  <span className="font-display-hero text-headline-md text-pink leading-none tracking-wider uppercase block text-center">{verdict.big}</span>
                  <span className="font-mono text-[9px] text-pink tracking-widest block text-center uppercase font-bold">{verdict.small}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  href={stepHref(jobId, next)}
                  className="w-full flex items-center justify-center gap-1.5 bg-lime hover:bg-lime/90 text-ink font-body-sm text-[13px] font-bold py-2.5 px-3 rounded-lg shadow-[2px_2px_0_0_#000000] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer border border-black"
                >
                  <span>Continue: {STEP_META[next].label}</span>
                  <span aria-hidden className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
                <Link
                  href={stepHref(jobId, "interview")}
                  className="w-full flex items-center justify-center gap-1.5 bg-ink hover:bg-black text-paper font-body-sm text-[12px] font-bold py-2 px-3 rounded-lg shadow-[1px_1px_0_0_#000000] hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-pointer border border-black"
                >
                  <span aria-hidden className="material-symbols-outlined text-gold text-[15px]">replay</span>
                  <span>Rehearse Scene</span>
                </Link>
                <span className="font-mono text-[9px] text-ink/60 uppercase tracking-wider text-center font-semibold pt-1">
                  Next: Step {nextIndex} of {STEPS.length} · {STEP_META[next].title}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* DIRECTOR ROAST strip */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-3 bg-surface-container-high border border-border-dark px-4 py-2.5 rounded-xl shadow-[2px_2px_0_0_#000000] overflow-hidden">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-1.5 shrink-0">
              <span aria-hidden className="w-2 h-2 rounded-full bg-pink animate-pulse"></span>
              <span className="font-sticker-label text-[11px] bg-gold text-ink px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-black shadow-[1px_1px_0_0_#000000] -rotate-1 leading-none">DIRECTOR ROAST</span>
            </div>
            <div className="flex items-center gap-2 truncate font-body-sm text-[13px] text-on-surface leading-none">
              <span aria-hidden className="material-symbols-outlined text-gold text-[16px] shrink-0">campaign</span>
              <span className="truncate">
                {totalQuestions === 0 ? (
                  <>“No script yet. Write your questions and start rehearsing, star.”</>
                ) : (
                  <>
                    “You&apos;ve rehearsed <span className="text-lime font-bold">{practised} questions</span>. {company} could ask <span className="text-pink font-bold">{totalQuestions}</span> — that’s a <strong className="text-pink">{deficit}-scene deficit</strong>, star.”
                  </>
                )}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[10px] bg-ink/60 text-outline border border-border-dark px-2 py-1 rounded uppercase tracking-wider hidden sm:inline-block">
              DEFICIT: -{deficit}
            </span>
            <Link
              href={stepHref(jobId, "questions")}
              className="inline-flex items-center gap-1.5 bg-lime hover:bg-lime/90 text-ink font-body-sm text-[12px] font-bold px-3 py-1 rounded-lg shadow-[1px_1px_0_0_#000000] hover:-translate-y-0.5 transition-all cursor-pointer border border-black"
            >
              <span>{totalQuestions ? `View ${totalQuestions} Questions` : "Write Questions"}</span>
              <span aria-hidden className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </Link>
          </div>
        </div>

        {/* 4. 2x2 GRID OF FLAT COLOUR CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md w-full">
          {/* Card 1: Pink */}
          <Link
            href={stepHref(jobId, "resume")}
            className="group relative flex flex-col justify-between bg-pink text-ink rounded-xl p-5 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_#000000] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] hover:-rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_#000000] transition-all cursor-pointer border border-black overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-ink/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-ink font-bold">PLOT HOLES SPOTTED</span>
              <div aria-hidden className="w-6 h-6 rounded-full bg-ink/10 flex items-center justify-center text-ink transition-transform group-hover:rotate-12">
                <span className="material-symbols-outlined text-[18px]">warning</span>
              </div>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="font-headline-md text-headline-md sm:text-[32px] leading-tight uppercase tracking-tight font-normal text-primary" style={CARD_TEXT_STYLE}>
                {weakSpots === null ? (
                  "RÉSUMÉ NOT SCANNED YET."
                ) : (
                  <>
                    <span data-testid="overview-card-warning">{weakSpots}</span> WEAK SPOT{weakSpots === 1 ? "" : "S"}. {weakSpots > 0 ? "STILL IGNORING?" : "CLEAN TAKE."}
                  </>
                )}
              </div>
              <p className="font-body-md text-body-md text-ink/90 font-medium leading-snug">
                {weakSpots === null
                  ? "Tailor your résumé to find the JD skills your CV doesn't show."
                  : weak.length > 0
                    ? `${weak.slice(0, 2).map((w) => w.skill).join(" & ")} flagged as shaky.`
                    : "Every JD skill shows up on your CV."}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 bg-ink text-primary group-hover:bg-black/90 px-3.5 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>{weakSpots === null ? "Tailor my résumé" : "Drill them"}</span>
                <span aria-hidden className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-[10px] text-ink/70 font-semibold uppercase tracking-wider">
                CRITICALITY: {weakSpots === null ? "UNKNOWN" : weakSpots >= 3 ? "HIGH" : weakSpots > 0 ? "MEDIUM" : "LOW"}
              </span>
            </div>
          </Link>

          {/* Card 2: Gold */}
          <Link
            href={stepHref(jobId, "resume")}
            className="group relative flex flex-col justify-between bg-gold text-ink rounded-xl p-5 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_#000000] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] hover:rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_#000000] transition-all cursor-pointer border border-black overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-ink/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-ink font-bold">RÉSUMÉ GLOW-UP</span>
              <span className="font-sticker-label text-sticker-label bg-ink text-gold px-2 py-0.5 rounded -rotate-2 group-hover:rotate-0 uppercase tracking-wider font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.3)] transition-transform">
                {tailored ? "VERIFIED" : "PENDING"}
              </span>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <span className="font-display-hero text-display-number sm:text-[40px] leading-none tracking-tight font-extrabold text-primary" style={CARD_TEXT_STYLE}>
                  {tailored ? (
                    <>
                      {atsBefore} → <span data-testid="overview-card-fact_check">{atsAfter}</span>
                    </>
                  ) : (
                    "– → –"
                  )}
                </span>
                <span className="font-sticker-label text-sticker-label bg-ink text-lime px-2 py-0.5 rounded font-bold uppercase tracking-wide shadow-[0_2px_0_0_rgba(0,0,0,0.2)] transition-transform group-hover:scale-105">
                  {tailored ? `${atsAfter - atsBefore >= 0 ? "+" : ""}${atsAfter - atsBefore} PTS` : "NOT TAILORED"}
                </span>
              </div>
              <p className="font-body-md text-body-md text-ink/90 font-semibold leading-snug">
                {tailored ? `ATS score, after edits for ${company} keywords` : "ATS score appears once your résumé is tailored"}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 bg-ink text-primary group-hover:bg-black/90 px-3.5 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>Open résumé</span>
                <span aria-hidden className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-[10px] text-ink/70 font-semibold uppercase tracking-wider">ATS MATCH: {tailored ? `${atsAfter}%` : "–"}</span>
            </div>
          </Link>

          {/* Card 3: Violet */}
          <Link
            href={stepHref(jobId, "interview")}
            className="group relative flex flex-col justify-between bg-violet text-primary rounded-xl p-5 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_#000000] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] hover:-rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_#000000] transition-all cursor-pointer border border-black overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-white/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-primary font-bold">INTERVAL CHECK</span>
              <div aria-hidden className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-primary transition-transform group-hover:rotate-12">
                <span className="material-symbols-outlined text-[18px]">videocam</span>
              </div>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="font-headline-md text-headline-md sm:text-[32px] leading-tight text-primary uppercase tracking-tight font-normal" style={CARD_TEXT_STYLE}>
                {roundsDone} OF 2 MOCK ROUNDS DONE
              </div>
              <p className="font-body-md text-body-md text-primary/90 font-medium leading-snug">
                {roundsDone === 2 ? "Both rounds done. Retake any time to sharpen the scene." : "AI interviewer Naisha is waiting. Cold feet don’t clear rounds."}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 bg-ink text-lime group-hover:bg-black/90 px-3.5 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>Face Naisha</span>
                <span aria-hidden className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-[10px] text-primary/70 font-semibold uppercase tracking-wider">REQUIRED SIM</span>
            </div>
          </Link>

          {/* Card 4: Lime. Goes straight to the first weak spot when there is one. */}
          <Link
            href={questionsHref}
            data-testid="questions-card"
            className="group relative flex flex-col justify-between bg-lime text-ink rounded-xl p-5 sm:p-space-md min-h-[175px] h-full shadow-[0_3px_0_0_#000000] hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] hover:rotate-1 active:translate-y-0.5 active:shadow-[0_2px_0_0_#000000] transition-all cursor-pointer border border-black overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-ink/20 pb-2">
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-ink font-bold">LEAKED SCRIPT</span>
              <div aria-hidden className="w-6 h-6 rounded-full bg-ink/10 flex items-center justify-center text-ink transition-transform group-hover:rotate-12">
                <span className="material-symbols-outlined text-[18px]">quickreply</span>
              </div>
            </div>
            <div className="my-2 flex flex-col gap-1">
              <div className="font-headline-md text-headline-md sm:text-[32px] leading-tight uppercase tracking-tight font-normal text-primary" style={CARD_TEXT_STYLE}>
                {weakQuestions.length > 0 ? `${weakQuestions.length} WEAK SPOT${weakQuestions.length === 1 ? "" : "S"} TO RE-SHOOT` : totalQuestions > 0 ? `${totalQuestions} QUESTIONS THEY COULD ASK` : "40 QUESTIONS TO WRITE"}
              </div>
              <p className="font-body-md text-body-md text-ink/90 font-medium leading-snug">
                {totalQuestions === 0
                  ? `Likely ${company} questions from the job post, your CV and their website.`
                  : `${practised} of ${totalQuestions} practised. ${weakQuestions.length > 0 ? "Answers under 6/10 land here until you beat them." : "Likely questions, not leaked ones."}`}
              </p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1.5 bg-ink text-primary group-hover:bg-black/90 px-3.5 py-2 rounded-lg font-body-sm text-body-sm font-bold shadow-[0_2px_0_0_rgba(0,0,0,0.4)] transition-all pointer-events-none">
                <span>{weakQuestions.length > 0 ? "Fix the first one" : totalQuestions > 0 ? "See them" : "Write them"}</span>
                <span aria-hidden className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
              <span className="font-mono text-[10px] text-ink/70 font-semibold uppercase tracking-wider">WEAK-SPOT LOOP</span>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
