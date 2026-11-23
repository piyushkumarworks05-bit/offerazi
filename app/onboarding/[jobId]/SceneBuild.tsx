"use client";

import Link from "next/link";
import { useEffect, useState, type RefObject } from "react";
import { ReplaceCv } from "@/components/app/ReplaceCv";
import { premiereLabel } from "@/lib/steps";
import { SceneHeading, Sym, rollOf, type Failure, type TaskKey, type TaskState } from "./shared";

type Props = {
  jobId: string;
  name: string;
  role: string;
  company: string;
  date: string | null;
  cvLabel: string;
  tasks: Record<TaskKey, TaskState>;
  failure: Failure;
  pct: number;
  allDone: boolean;
  skippedAny: boolean;
  finishing: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRetryCv: () => void;
  onRetryResume: () => void;
  onSkip: (key: TaskKey) => void;
  onFinish: () => void;
};

/** Seconds since the scene opened. */
function useElapsed(running: boolean) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  return secs;
}

const mmss = (secs: number) => `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
const mss = (secs: number) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
const KEYS: TaskKey[] = ["cv", "resume", "company", "questions"];

/** Cycles through a list of lines every few seconds, with a short fade. */
function useRotating(lines: string[], on: boolean) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(true);
  useEffect(() => {
    if (!on) return;
    let fade: ReturnType<typeof setTimeout>;
    const t = setInterval(() => {
      setShown(false);
      fade = setTimeout(() => {
        setI((n) => n + 1);
        setShown(true);
      }, 250);
    }, 3800);
    return () => {
      clearInterval(t);
      clearTimeout(fade);
    };
  }, [on]);
  return { line: lines[i % lines.length], shown };
}

const BARCODE = ["w-[3px]", "w-[1px]", "w-[4px]", "w-[1.5px]", "w-[3px]", "w-[2px]", "w-[5px]", "w-[1px]", "w-[2.5px]", "w-[4px]", "w-[1px]", "w-[3.5px]", "w-[2px]", "w-[4px]", "w-[1px]", "w-[3px]", "w-[5px]", "w-[2px]", "w-[1px]", "w-[3px]"];

type Row = { key: TaskKey; label: string; done: string; preview?: boolean };

/** Stitch 17 · Scene 3: the box-office ticket dispenser printing the prep dossier. */
export function SceneBuild(p: Props) {
  const COMPANY = p.company.toUpperCase();
  const NAME = p.name.toUpperCase();
  const failed = !!p.failure;
  const running = !p.allDone && !failed;
  const secs = useElapsed(running);
  const elapsed = mmss(secs);
  // When each step finished (seconds into the scene), shown on its badge like "VERIFIED (0:04)".
  const [doneAt, setDoneAt] = useState<Partial<Record<TaskKey, number>>>({});
  const newlyDone = KEYS.filter((k) => p.tasks[k] === "done" && doneAt[k] === undefined);
  if (newlyDone.length) setDoneAt((t) => ({ ...t, ...Object.fromEntries(newlyDone.map((k) => [k, secs])) }));
  const premiere = premiereLabel(p.date) ?? "Release date TBA";
  const act = Math.round((p.pct / 100) * 4);
  const roll = rollOf(p.jobId);
  const slug = p.company.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 18) || "OFFERAZI";
  const initials =
    p.name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "ME";

  const rows: Row[] = [
    { key: "cv", label: "CV ANALYSIS", done: "VERIFIED" },
    { key: "resume", label: "RÉSUMÉ REWRITE", done: "READY" },
    { key: "company", label: `${COMPANY} INTEL`, done: "FILED", preview: true },
    { key: "questions", label: "LIKELY QUESTIONS", done: "ARMED", preview: true },
  ];

  const phrases = [
    "Reading your CV. Inventing nothing. Mild candidate anxiety detected.",
    `Rewriting your résumé for ${p.company}. Every line comes from your CV.`,
    `Scouting ${p.company} from your job description and recruiter-speak.`,
    "Polishing STAR pitch deck with Main-Character cinematic confidence.",
    "Thermal ink printing at 240 DPI. Final interview pass emerging.",
  ];
  const ticker = useRotating(phrases, running);
  const status = failed
    ? "Reel jammed. One scene needs you: see the ticket."
    : p.allDone
      ? p.skippedAny
        ? "Dossier printed. Finish your résumé any time on the Résumé page."
        : "Dossier printed. Your prep kit is ready. Take a bow."
      : ticker.line;

  return (
    <div className="s17 bg-[#090c0a] text-on-surface selection:bg-lime selection:text-ink min-h-dvh flex flex-col justify-between relative overflow-hidden">
      {/* Soundstage ambience */}
      <div aria-hidden className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-lime/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div aria-hidden className="absolute -bottom-40 -right-40 w-[700px] h-[700px] bg-pink/10 rounded-full blur-[160px] pointer-events-none"></div>
      <div aria-hidden className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[500px] h-[500px] bg-sky/5 rounded-full blur-[180px] pointer-events-none"></div>
      <div aria-hidden className="absolute top-24 left-10 pointer-events-none font-mono text-[#343d36] text-[11px] select-none tracking-widest hidden sm:block">+ 00:14:28:12 {"//"} CAM-A</div>
      <div aria-hidden className="absolute top-24 right-12 pointer-events-none font-mono text-[#343d36] text-[11px] select-none tracking-widest hidden sm:block">+ 5400K {"//"} 1/48s</div>
      <div aria-hidden className="absolute bottom-16 left-12 pointer-events-none font-mono text-[#343d36] text-[11px] select-none tracking-widest hidden sm:block">+ STAGE-POS [X:84 Y:19]</div>
      <div aria-hidden className="absolute bottom-16 right-16 pointer-events-none font-mono text-[#343d36] text-[11px] select-none tracking-widest hidden sm:block">+ AUDIO PEAK: -2.4dB</div>

      {/* TOP NAVIGATION CHROME */}
      <header className="relative z-50 bg-[#090c0a]/90 backdrop-blur-md border-b border-[#1f2621]">
        <div className="h-16 max-w-7xl mx-auto px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/app" className="flex items-center gap-2 group">
              <span className="font-display-hero text-2xl tracking-wider text-primary uppercase select-none group-hover:text-lime transition-colors">OFFERAZI</span>
              <Sym name="auto_awesome" className="text-gold text-xl select-none animate-spin [animation-duration:8s]" />
            </Link>
            <div aria-hidden className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#1a211c] border border-[#343d36]/40 text-[10px] font-mono text-lime font-semibold uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-lime animate-ping"></span>
              BOLLYWOOD ENGINE v3.4
            </div>
          </div>

          <nav aria-label="Studio" className="hidden md:flex items-center gap-8">
            <Link href="/app" className="font-body-md text-sm text-on-surface-variant hover:text-on-surface transition-colors">
              Production Overview
            </Link>
            <span aria-current="page" className="transition-colors text-lime font-bold text-sm flex items-center gap-1.5">
              <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime"></span>
              Stage Diagnostics
            </span>
            <a href="#dossier" className="font-body-md text-sm text-on-surface-variant hover:text-on-surface transition-colors">
              Offer Dossier
            </a>
          </nav>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <span aria-hidden className={`w-2 h-2 rounded-full ${p.allDone ? "bg-lime" : "bg-pink animate-pulse"}`}></span>
                <span className={`font-mono font-bold text-[10px] uppercase tracking-widest ${p.allDone ? "text-lime" : "text-pink"}`}>{p.allDone ? "DISPENSED" : "LIVE DISPENSE"}</span>
              </div>
              <ol aria-label="Setup scenes" className="flex items-center gap-1.5">
                {["Scene 1: casting", "Scene 2: premiere date"].map((s) => (
                  <li key={s} className="flex items-center gap-1.5">
                    <span title={`${s} (done)`} className="flex items-center justify-center w-4 h-4 rounded-full bg-lime text-ink shadow-[0_0_6px_#C6FF3D]">
                      <Sym name="check" className="text-[10px] font-black" />
                      <span className="sr-only">{s} (done)</span>
                    </span>
                    <span aria-hidden className="w-3 h-0.5 bg-lime rounded-full"></span>
                  </li>
                ))}
                <li aria-current="step">
                  {p.allDone ? (
                    <span title="Scene 3: spotlight (done)" className="flex items-center justify-center w-4 h-4 rounded-full bg-lime text-ink shadow-[0_0_6px_#C6FF3D]">
                      <Sym name="check" className="text-[10px] font-black" />
                      <span className="sr-only">Scene 3: spotlight (done)</span>
                    </span>
                  ) : (
                    <span title="Scene 3: printing your prep" className="relative flex items-center justify-center w-4 h-4 rounded-full bg-pink text-primary shadow-[0_0_10px_#FF3E7F]">
                      <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
                      <span className="sr-only">Scene 3: printing your prep</span>
                    </span>
                  )}
                </li>
              </ol>
            </div>
            <div
              title={p.name}
              className="w-9 h-9 rounded-full bg-[#28342c] border border-lime/40 flex items-center justify-center text-lime font-mono text-xs font-bold shadow-[0_0_8px_rgba(198,255,61,0.2)]"
            >
              <span aria-hidden>{initials}</span>
              <span className="sr-only">Signed in as {p.name}</span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN SOUNDSTAGE */}
      <main id="main" className="w-full flex-1 flex flex-col justify-center max-w-7xl mx-auto px-6 py-6 z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT: TYPOGRAPHY & TELEMETRY */}
          <div className="lg:col-span-6 flex flex-col items-start justify-center min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div className="inline-flex items-center gap-1.5 bg-[#131815] border border-lime/40 text-lime font-mono font-bold text-[11px] uppercase tracking-wider px-3 py-1 rounded shadow-[2px_2px_0px_#000]">
                <span aria-hidden className="w-2 h-2 rounded-full bg-lime animate-ping"></span>
                LIVE SOUNDSTAGE 04 {"//"} 24 FPS OFFERAZI RAW
              </div>
              <div className="inline-flex items-center gap-1.5 bg-pink text-primary font-mono font-bold text-[11px] uppercase tracking-wider px-3 py-1 rounded shadow-[2px_2px_0px_#000]">
                SCENE 3 OF 3: THE DISPENSE
              </div>
            </div>

            <div className="relative mb-4">
              <SceneHeading headingRef={p.headingRef} className="font-display-hero text-6xl sm:text-7xl lg:text-[84px] text-paper uppercase tracking-tight leading-[0.85] flex flex-col">
                <span className="title-shadow-retro">{p.allDone ? "CUE" : "HOLD"}</span>
                <span className="text-lime title-shadow-lime">THE</span>
                <span className="title-shadow-retro">APPLAUSE.</span>
              </SceneHeading>
            </div>

            <p className="font-body-md text-base sm:text-lg text-[#9ea68e] max-w-lg mb-6 leading-relaxed">
              {p.allDone ? "We printed the master dossier for " : "We’re printing the master dossier for "}
              <span className="text-paper font-semibold underline decoration-lime decoration-2 underline-offset-4">{p.role}</span> at{" "}
              <span className="text-paper font-semibold underline decoration-pink decoration-2 underline-offset-4">{p.company}</span>.{" "}
              {p.allDone ? "Your prep kit is ready." : failed ? "Paused: one scene needs you." : "Estimated roll time: about a minute."}
            </p>

            {/* DIRECTOR'S CUT MONITOR */}
            <div className="w-full max-w-lg bg-[#0e1310] border-2 border-[#1f2621] rounded-xl p-3 shadow-[5px_5px_0px_#000000] relative overflow-hidden mb-5">
              <div className="flex items-center justify-between border-b border-[#1f2621] pb-2 mb-2 font-mono text-[10px] text-[#7d8777]">
                <span className="flex items-center gap-1.5 text-lime font-bold">
                  <Sym name="videocam" className="text-[12px]" /> DIRECTORS CUT MONITOR
                </span>
                <span aria-hidden className="text-[#9ea68e] tracking-wider">
                  {running ? "REC ●" : p.allDone ? "CUT ■" : "PAUSED ❚❚"} [{elapsed}]
                </span>
              </div>
              <div className="space-y-1 font-mono">
                <div className="text-xs text-paper flex flex-wrap items-center gap-x-2">
                  <span className="text-gold font-bold">TAKE 01:</span>
                  <span className="text-primary font-semibold">{p.name}</span> as <span className="text-lime">{p.role} candidate</span>
                </div>
                <div className="text-[11px] text-[#9ea68e]">STAGE DIRECTIVE: Zero fluff. Crisp metrics only. Nothing invented.</div>
              </div>
            </div>

            {/* LIVE STATUS TICKER */}
            <div
              className={`w-full max-w-lg bg-[#131815] border rounded-xl px-4 py-2.5 flex items-center gap-3 shadow-[4px_4px_0px_#000000] mb-5 ${failed ? "border-pink/50" : "border-lime/30"}`}
            >
              <span aria-hidden className="relative flex h-3 w-3 shrink-0">
                {running && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime opacity-75"></span>}
                <span className={`relative inline-flex rounded-full h-3 w-3 ${failed ? "bg-pink" : "bg-lime"}`}></span>
              </span>
              <div
                aria-live="polite"
                className={`font-mono text-xs sm:text-sm tracking-wide truncate transition-opacity duration-200 ${failed ? "text-pink" : "text-lime"} ${running && !ticker.shown ? "opacity-0" : "opacity-100"}`}
              >
                {status}
              </div>
            </div>

            <div aria-hidden className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#9ea68e] font-mono text-[11px] tracking-wider uppercase">
              <span className="flex items-center gap-1 text-gold font-bold">
                <Sym name="confirmation_number" className="text-[13px]" />
                ROLL: {roll}
              </span>
              <span className="text-[#343d36] font-black">{"//"}</span>
              <span className="text-sky font-medium">AUDIO: 48kHz DESI-SYNC</span>
              <span className="text-[#343d36] font-black">{"//"}</span>
              <span className="text-paper font-medium">VOLT: 240V PURE CINEMA</span>
            </div>
          </div>

          {/* RIGHT: TICKET DISPENSER */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative min-h-[580px] w-full">
            <div aria-hidden className="absolute -top-10 w-[450px] max-w-full h-[550px] pointer-events-none z-10 flex items-center justify-center">
              <div className="absolute w-full h-full rounded-full bg-lime/15 blur-[100px]"></div>
              <div className="absolute w-72 h-80 rounded-full bg-gold/15 blur-[80px]"></div>
              <div className="absolute w-48 h-60 rounded-full bg-paper/10 blur-[60px]"></div>
            </div>

            <div className="relative w-full max-w-[420px] flex flex-col items-center">
              {/* THE EMERGING TICKET */}
              <div id="dossier" className="relative w-full bg-paper text-ink rounded-t-xl scroll-mt-24 shadow-[10px_10px_0px_#000000] border-2 border-b-0 border-[#090c0a]/80 rotate-2 hover:rotate-0 transition-transform duration-500 z-20 pb-5 overflow-hidden">
                <div aria-hidden className="w-full h-4 bg-[#090c0a] flex justify-between items-start px-0.5 overflow-hidden">
                  {Array.from({ length: 11 }, (_, i) => (
                    <span key={i} className="w-3.5 h-3.5 rounded-full bg-paper -mt-2"></span>
                  ))}
                </div>

                <div aria-hidden className="absolute top-5 right-2 flex flex-col items-end gap-1 pointer-events-none z-30">
                  <div className="bg-gold text-ink font-sticker-label text-xs uppercase px-2.5 py-0.5 shadow-[2px_2px_0px_#000] border-2 border-[#090c0a] -rotate-6 tracking-wider">HOT OFF THE REEL</div>
                  <div className="bg-lime text-ink font-mono font-black text-[9px] uppercase px-1.5 py-0.5 shadow-[1.5px_1.5px_0px_#000] border border-[#090c0a] rotate-3">100% AUDIT PROOF</div>
                </div>

                <div className="px-5 pt-3 pb-2">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-extrabold tracking-widest text-ink/70 uppercase">
                    <Sym name="theaters" className="text-[14px] text-pink" />
                    OFFERAZI PICTURES • LIVE DISPENSE
                  </div>
                  <div className="font-headline-md text-3xl text-ink uppercase tracking-wide leading-none mt-1">INTERVIEW DOSSIER</div>
                  <div suppressHydrationWarning className="text-[11px] font-mono font-medium text-ink/60 mt-0.5 uppercase">
                    FILM ROLL {roll} {"//"} {premiere}
                  </div>
                </div>

                <div aria-hidden className="relative my-2">
                  <div className="border-b-2 border-dashed border-ink/30 w-full"></div>
                  <div className="absolute -left-3 top-[-8px] w-4 h-4 rounded-full bg-[#090c0a]"></div>
                  <div className="absolute -right-3 top-[-8px] w-4 h-4 rounded-full bg-[#090c0a]"></div>
                </div>

                {/* RECEIPT ROWS = the four real build steps */}
                <ul aria-label="Prep build steps" className="px-5 space-y-2.5 font-mono text-xs">
                  {rows.map((r) => {
                    const state = p.tasks[r.key];
                    const label = (
                      <span className="font-bold text-ink flex items-center gap-1 min-w-0">
                        {state === "running" && <span aria-hidden className="w-2 h-2 shrink-0 rounded-full bg-pink animate-ping"></span>}
                        {state === "failed" && <Sym name="error" className="text-[13px] text-pink" />}
                        <span className="truncate">{r.label}</span>
                        {r.preview && <span className="shrink-0 text-[8px] font-extrabold tracking-wider bg-ink/10 text-ink/70 px-1 py-px rounded">PREVIEW</span>}
                      </span>
                    );

                    if (state === "running" || state === "failed") {
                      const isFail = state === "failed";
                      return (
                        <li
                          key={r.key}
                          data-testid={`task-${r.key}`}
                          data-state={state}
                          className={`flex flex-col gap-1 p-2 rounded border ${isFail ? "bg-pink/10 border-pink/60" : "bg-gold/15 border-gold/40"}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            {label}
                            <span className={`shrink-0 inline-flex items-center gap-1 font-extrabold px-1.5 py-0.5 rounded text-[10px] ${isFail ? "bg-pink text-primary" : "bg-gold text-ink"}`}>
                              {isFail ? "REEL JAMMED" : "PRINTING…"}
                            </span>
                          </div>
                          {!isFail && (
                            <div aria-hidden className="w-full h-1.5 bg-ink/20 rounded-full overflow-hidden">
                              <div className="h-full bg-ink rounded-full w-2/3 transition-all duration-300"></div>
                            </div>
                          )}
                          {isFail && p.failure?.key === r.key && (
                            <div className="flex flex-col gap-2 pt-1">
                              <p role="alert" className="font-body-sm text-[12px] leading-snug text-ink">
                                {p.failure.message}
                              </p>
                              {r.key === "cv" ? (
                                <ReplaceCv jobId={p.jobId} onReplaced={p.onRetryCv} variant="dark" />
                              ) : (
                                <button
                                  type="button"
                                  onClick={p.onRetryResume}
                                  className="w-full py-2 bg-lime text-ink rounded font-mono text-xs font-black uppercase shadow-[2px_2px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5 border border-[#090c0a]"
                                >
                                  <Sym name="replay" className="text-[15px]" /> TRY AGAIN ↻
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => p.onSkip(r.key)}
                                className="text-center font-mono text-[11px] font-bold text-ink hover:text-pink uppercase underline underline-offset-2"
                              >
                                Skip this scene, fix later
                              </button>
                            </div>
                          )}
                        </li>
                      );
                    }

                    return (
                      <li
                        key={r.key}
                        data-testid={`task-${r.key}`}
                        data-state={state}
                        className={`flex items-center justify-between ${state === "waiting" ? "opacity-50" : ""}`}
                      >
                        {label}
                        <span aria-hidden className="flex-1 mx-2 border-b border-dotted border-ink/30 min-w-4"></span>
                        {state === "done" ? (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-lime text-ink font-bold px-1.5 py-0.5 rounded text-[10px] shadow-[1px_1px_0px_#000]">
                            <Sym name="check" className="text-[11px] font-black" /> {r.done}
                            {doneAt[r.key] !== undefined && ` (${mss(doneAt[r.key] ?? 0)})`}
                          </span>
                        ) : state === "skipped" ? (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-orange/20 text-ink font-bold px-1.5 py-0.5 rounded text-[10px]">FIX LATER</span>
                        ) : (
                          <span className="shrink-0 text-ink font-bold text-[10px] tracking-wider uppercase">STANDBY QUEUE</span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <div aria-hidden className="relative my-3">
                  <div className="border-b-2 border-dashed border-ink/30 w-full"></div>
                  <div className="absolute -left-3 top-[-8px] w-4 h-4 rounded-full bg-[#090c0a]"></div>
                  <div className="absolute -right-3 top-[-8px] w-4 h-4 rounded-full bg-[#090c0a]"></div>
                </div>

                <div className="px-5 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] text-ink/70 uppercase font-extrabold tracking-widest">CINEMA ADMIT PASS</div>
                    <div className="font-title-lg text-lg text-ink font-extrabold uppercase tracking-tight truncate">ADMIT ONE: {NAME}</div>
                    <div className="font-mono text-[10px] text-ink/70">GATE: BOX-OFFICE {"//"} ACCESS: UNLIMITED</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-[10px] text-ink/70 uppercase font-bold">ACT</div>
                    <div className="font-display-hero text-3xl text-ink leading-none">
                      {act}
                      <span className="text-pink">/</span>4
                    </div>
                  </div>
                </div>

                <div aria-hidden className="px-5 mt-3 pt-2 border-t border-ink/15 flex items-center justify-between">
                  <div className="flex items-end h-7 gap-[2px] opacity-90">
                    {BARCODE.map((w, i) => (
                      <span key={i} className={`${w} h-full bg-ink`}></span>
                    ))}
                  </div>
                  <div suppressHydrationWarning className="font-mono text-[9px] text-ink font-extrabold tracking-wider text-right uppercase">
                    {slug}-PREP
                    <br />
                    AUTH: STAGE-OK-{new Date().getFullYear()}
                  </div>
                </div>
              </div>

              {/* THE PRINTER MOUTH */}
              <div className="relative w-full -mt-4 z-30">
                <div className="w-full bg-[#1b221d] border-2 border-[#090c0a] rounded-t-xl p-2.5 shadow-[8px_8px_0px_#000000] flex flex-col items-center">
                  <div
                    role="progressbar"
                    aria-label="Prep progress"
                    aria-valuenow={p.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="w-11/12 h-4 bg-[#090c0a] rounded-full border border-[#2a342d] flex items-center justify-center shadow-inner overflow-hidden relative"
                  >
                    <div
                      className={`h-1 rounded-full transition-all duration-700 ${failed ? "bg-pink shadow-[0_0_10px_#FF3E7F]" : "bg-lime shadow-[0_0_10px_#C6FF3D]"} ${running ? "animate-pulse" : ""}`}
                      style={{ width: `${20 + p.pct * 0.6}%` }}
                    ></div>
                  </div>
                  <div className="w-full flex items-center justify-between px-2 pt-2 text-[10px] font-mono font-bold text-[#9ea68e] uppercase tracking-wider">
                    <span className="flex items-center gap-1.5 text-primary">
                      <span aria-hidden className={`w-2 h-2 rounded-full bg-lime ${running ? "animate-ping" : ""}`}></span>
                      DISPENSER MK-IV {"//"} HIGH-SPEED
                    </span>
                    <span className={failed ? "text-pink" : p.allDone ? "text-lime" : "text-gold"}>FEED: {failed ? "JAMMED" : p.allDone ? "COMPLETE" : "ACTIVE"}</span>
                  </div>
                </div>

                <div className="w-full bg-[#121714] border-2 border-t-0 border-[#090c0a] rounded-b-xl px-4 py-3 shadow-[8px_8px_0px_#000000] flex items-center justify-between gap-3">
                  <div aria-hidden className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded border border-[#1f2621]">
                      <div className="w-2.5 h-2.5 rounded-full bg-lime shadow-[0_0_8px_#C6FF3D]"></div>
                      <div className={`w-2.5 h-2.5 rounded-full bg-pink shadow-[0_0_8px_#FF3E7F] ${running ? "animate-pulse" : ""}`}></div>
                      <div className="w-2.5 h-2.5 rounded-full bg-sky"></div>
                    </div>
                    <span className={`font-mono text-[11px] font-bold tracking-wider hidden sm:inline ${failed ? "text-pink" : "text-lime"}`}>{failed ? "NEEDS YOU" : "ONLINE"}</span>
                  </div>
                  {p.allDone ? (
                    <button
                      type="button"
                      onClick={p.onFinish}
                      disabled={p.finishing}
                      aria-busy={p.finishing}
                      className="group relative bg-lime hover:bg-[#b5f028] text-ink font-mono text-xs font-black px-4 py-2 rounded shadow-[3px_3px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] transition-all flex items-center gap-1.5 cursor-pointer disabled:cursor-wait disabled:opacity-80"
                    >
                      <Sym name={p.finishing ? "progress_activity" : "bolt"} className={`text-[15px] ${p.finishing ? "animate-spin" : "group-hover:rotate-12 transition-transform"}`} />
                      <span>{p.finishing ? "OPENING…" : "GO TO MY PREP"}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="relative bg-lime text-ink font-mono text-xs font-black px-4 py-2 rounded shadow-[3px_3px_0px_#000000] flex items-center gap-1.5 opacity-70 cursor-not-allowed"
                    >
                      <Sym name={failed ? "pan_tool" : "bolt"} className="text-[15px]" />
                      <span>{failed ? "FIX THE JAM ABOVE" : "PRINTING YOUR PREP…"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full bg-[#090c0a] border-t border-[#1f2621] py-3.5 relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-[11px]">
          <div className="flex items-center gap-2 text-[#7d8777]">
            <span className="text-lime font-bold">OFFERAZI CANDIDATE STUDIO</span>
            <span aria-hidden>{"//"}</span>
            <span className="text-[#9ea68e]">STAGE 03 LIVE RENDER ENGINE</span>
          </div>
          <div suppressHydrationWarning className="text-[#343d36] tracking-wider">
            © {new Date().getFullYear()} ALL RIGHTS RESERVED. BOX-OFFICE VERIFIED PRODUCTION.
          </div>
        </div>
      </footer>
    </div>
  );
}
