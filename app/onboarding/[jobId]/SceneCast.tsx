"use client";

import { useEffect, useState, type RefObject } from "react";
import Link from "next/link";
import { HelpButton, SceneHeading, Sym, rollOf, shortDate, todayIso } from "./shared";

type Props = {
  jobId: string;
  name: string;
  role: string;
  company: string;
  initialRole: string;
  initialCompany: string;
  errors: { role?: string | null; company?: string | null };
  locked: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onRole: (v: string) => void;
  onCompany: (v: string) => void;
  onBlurRole: () => void;
  onBlurCompany: () => void;
  onSubmit: () => void;
};

function Badge({ error, value, initial, parsedClass, parsedLabel }: { error: boolean; value: string; initial: string; parsedClass: string; parsedLabel: string }) {
  if (error) return <span className="font-mono text-[11px] text-pink font-bold animate-pulse">REQUIRED!</span>;
  if (value.trim() !== initial.trim()) return <span className="font-mono text-[11px] text-lime font-bold">EDITED</span>;
  if (!initial.trim()) return null;
  return <span className={`font-mono text-[11px] font-bold ${parsedClass}`}>{parsedLabel}</span>;
}

function ChalkCircle() {
  return (
    <svg aria-hidden className="absolute -inset-2 w-[calc(100%+16px)] h-10 pointer-events-none stroke-pink fill-none" preserveAspectRatio="none" viewBox="0 0 300 48">
      <path d="M 10 24 C 20 8, 280 4, 290 22 C 298 38, 200 46, 30 42 C 5 40, 6 12, 40 10" strokeDasharray="6 4" strokeLinecap="round" strokeWidth="2.5" />
    </svg>
  );
}

function ErrorBanner({ id, children }: { id: string; children: string }) {
  return (
    <div id={id} role="alert" className="mt-1 p-1.5 bg-pink text-primary rounded flex items-center gap-1.5">
      <Sym name="error" className="text-[14px]" />
      <span className="font-body-sm text-[11px] font-semibold">{children}</span>
    </div>
  );
}

/** A running "REC" timecode: time spent on this slate, as HH:MM:SS:FF. */
function useTimecode() {
  const [frames, setFrames] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => setFrames(Math.floor(((Date.now() - start) / 1000) * 24)), 1000 / 12);
    return () => clearInterval(t);
  }, []);
  const ff = frames % 24;
  const s = Math.floor(frames / 24);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(ff)}`;
}

const SCENES = [
  { icon: "movie", label: "CASTING" },
  { icon: "theaters", label: "PREMIERE" },
  { icon: "emoji_objects", label: "SPOTLIGHT" },
] as const;

/** Stitch 14 · Scene 1: the compact clapperboard slate where the user confirms company + role. */
export function SceneCast(p: Props) {
  const firstName = p.name.split(" ")[0] || p.name;
  const timecode = useTimecode();
  return (
    <div className="bg-ink font-body-md text-on-surface relative min-h-dvh flex flex-col selection:bg-lime selection:text-ink">
      <div aria-hidden className="fixed inset-0 pointer-events-none film-grain z-0 opacity-40"></div>
      <div aria-hidden className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)] z-0"></div>

      <header className="top-0 left-0 w-full z-50 bg-ink/90 backdrop-blur-xl border-b border-border-dark relative">
        <div className="h-14 max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sym name="auto_awesome" className="text-lime text-[24px] animate-pulse" />
            <Link href="/app" className="font-headline-md text-headline-md tracking-wider text-primary uppercase select-none flex items-center gap-1.5">
              OFFERAZI<span aria-hidden className="inline-block w-2 h-2 rounded-full bg-pink"></span>
            </Link>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full border border-border-dark shadow-[2px_2px_0px_#000000]">
            <ol aria-label="Setup scenes" className="flex items-center gap-1">
              {SCENES.map((s, i) => (
                <li key={s.label} className="flex items-center gap-1">
                  {i > 0 && (
                    <span aria-hidden className="text-outline-variant text-[10px] select-none mr-1">
                      /
                    </span>
                  )}
                  <span
                    aria-current={i === 0 ? "step" : undefined}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-label-caps uppercase ${i === 0 ? "bg-pink text-primary font-bold" : "text-on-surface-variant"}`}
                  >
                    <Sym name={s.icon} className="text-[14px]" />
                    <span>
                      SCENE {i + 1}: {s.label}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:inline-flex items-center px-2.5 py-0.5 bg-surface-container-high rounded text-lime font-label-caps text-label-caps tracking-widest border border-outline-variant/40 shadow-[1px_1px_0px_#000000]">
              <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime mr-1.5 animate-ping"></span>PRE-PRODUCTION {"//"} STAGE-01
            </div>
            <HelpButton
              label="Help"
              className="flex items-center gap-1 font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
              labelClassName="hidden lg:inline font-semibold text-[11px]"
            >
              <p className="font-bold text-paper mb-1">Scene 1: who&apos;s hiring, for what?</p>
              <p>We read the company and the role from your job description. Fix either one if it&apos;s wrong, then press &ldquo;That&apos;s a wrap on casting&rdquo;.</p>
              <p className="mt-2 text-on-surface-variant">Next you&apos;ll pick your interview date, then we build your prep.</p>
            </HelpButton>
            <div title={p.name} className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <Sym name="person" className="text-on-primary text-[16px]" />
              <span className="sr-only">Signed in as {p.name}</span>
            </div>
          </div>
        </div>
      </header>

      <main id="main" className="w-full flex-1 relative z-10 max-w-7xl mx-auto px-6 lg:px-12 flex flex-col justify-center py-2 overflow-x-hidden">
        <div className="w-full flex flex-col items-center justify-between flex-1 py-1">
          {/* Top context track */}
          <div className="w-full flex items-center justify-between gap-3 pb-1 border-b border-border-dark/60 max-w-4xl mx-auto overflow-x-auto no-scrollbar whitespace-nowrap">
            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-surface-container rounded-full shadow-[1px_1px_0px_#000000]">
                <span aria-hidden className="w-2 h-2 rounded-full bg-pink animate-pulse"></span>
                <span className="font-label-caps text-[10px] text-on-surface uppercase tracking-wider">SLATE PRE-FLIGHT</span>
              </div>
              <span className="text-on-surface-variant text-[11px] font-mono">ROLL {rollOf(p.jobId)}</span>
            </div>
            <div aria-hidden className="flex items-center gap-2 font-mono text-[11px] text-pink shrink-0">
              <span className="inline-block w-2 h-2 rounded-full bg-pink animate-ping"></span>
              <span suppressHydrationWarning>REC [●] {timecode}</span>
            </div>
            <div aria-hidden className="flex items-center gap-2 shrink-0">
              {SCENES.map((s, i) => (
                <span key={s.label} className="flex items-center gap-2">
                  {i > 0 && <span className="text-on-surface-variant text-[11px]">→</span>}
                  <span
                    className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${i === 0 ? "bg-pink text-primary shadow-[1px_1px_0px_#000000]" : "bg-surface-container-high text-on-surface-variant opacity-60"}`}
                  >
                    <Sym name={i === 2 ? "military_tech" : s.icon} className="text-[13px]" />
                    <span className={`font-label-caps text-[10px] tracking-wider uppercase ${i === 0 ? "font-bold" : ""}`}>
                      0{i + 1} {s.label}
                    </span>
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center w-full max-w-xl my-auto relative">
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                p.onSubmit();
              }}
              className="w-full relative"
            >
              <SceneHeading headingRef={p.headingRef} className="sr-only">
                Confirm the cast
              </SceneHeading>
              {/* "CLAP!" sticker */}
              <div aria-hidden className="absolute -top-5 -right-3 z-30 pointer-events-none transform rotate-12">
                <div className="bg-lime text-ink font-sticker-label text-sticker-label px-2.5 py-0.5 rounded shadow-[3px_3px_0px_#000000] flex items-center gap-1 border border-ink">
                  <Sym name="volume_up" className="text-[15px]" />• CLAP!
                </div>
              </div>
              {/* Clapper stick */}
              <div aria-hidden className="w-full h-9 bg-ink rounded-t-lg overflow-hidden flex items-center relative shadow-[0_4px_12px_rgba(0,0,0,0.6)] border-b border-border-dark origin-bottom-left -rotate-2">
                <div className="absolute left-3 top-2 w-2.5 h-2.5 rounded-full bg-outline-variant shadow-[inset_1px_1px_1px_#000000]"></div>
              </div>

              {/* Slate body */}
              <div className="w-full bg-card-dark rounded-b-xl px-5 py-4 shadow-[6px_6px_0px_#000000] flex flex-col gap-2.5 relative border border-border-dark">
                <div className="flex items-center justify-between border-b border-dashed border-outline-variant/60 pb-2">
                  <div>
                    <div className="font-headline-md text-[24px] text-paper tracking-wider uppercase leading-none">OFFERAZI SLATE</div>
                    <div className="font-label-caps text-[10px] text-lime uppercase tracking-widest mt-0.5 font-bold">SCENE 01 {"//"} AUDITION TAKES</div>
                  </div>
                  <div aria-hidden className="text-right">
                    <span className="font-label-caps text-[10px] text-gold uppercase block tracking-wider">CAM-A • 4K</span>
                    <span className="font-display-number text-[14px] text-primary font-mono">24 FPS</span>
                  </div>
                </div>

                {/* Company */}
                <div className="bg-surface-container-lowest px-3 py-2 rounded flex flex-col">
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-widest flex items-center gap-1" htmlFor="company-input">
                      <Sym name="domain" className="text-[13px] text-lime" />
                      PRODUCTION (COMPANY)
                    </label>
                    <Badge error={!!p.errors.company} value={p.company} initial={p.initialCompany} parsedClass="text-lime/90" parsedLabel="CONFIRMED" />
                  </div>
                  <div className="relative">
                    <input
                      id="company-input"
                      aria-label="Company name"
                      type="text"
                      value={p.company}
                      maxLength={80}
                      autoComplete="organization"
                      placeholder="e.g. Paisa Labs, Kashflow, Rupeegate"
                      aria-invalid={!!p.errors.company}
                      aria-describedby={p.errors.company ? "company-error" : undefined}
                      onChange={(e) => p.onCompany(e.target.value)}
                      onBlur={p.onBlurCompany}
                      className="w-full bg-transparent text-paper font-title-lg text-[16px] focus:text-lime focus:outline-none transition-colors border-b border-outline-variant/60 focus:border-lime py-0.5 placeholder:text-on-surface-variant/50"
                    />
                    {p.errors.company && <ChalkCircle />}
                  </div>
                  {p.errors.company && <ErrorBanner id="company-error">{`Every film needs a studio. ${p.errors.company}`}</ErrorBanner>}
                </div>

                {/* Role */}
                <div className="bg-surface-container-lowest px-3 py-2 rounded flex flex-col relative transition-all">
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-widest flex items-center gap-1" htmlFor="role-input">
                      <Sym name="work" className="text-[13px] text-pink" />
                      ROLE TITLE (CHARACTER)
                    </label>
                    <Badge error={!!p.errors.role} value={p.role} initial={p.initialRole} parsedClass="text-gold" parsedLabel="PARSED" />
                  </div>
                  <div className="relative">
                    <input
                      id="role-input"
                      type="text"
                      value={p.role}
                      maxLength={80}
                      placeholder="Enter targeted position"
                      aria-invalid={!!p.errors.role}
                      aria-describedby={p.errors.role ? "role-error" : undefined}
                      onChange={(e) => p.onRole(e.target.value)}
                      onBlur={p.onBlurRole}
                      className="w-full bg-transparent text-paper font-title-lg text-[16px] focus:text-pink focus:outline-none transition-colors border-b border-outline-variant/60 focus:border-pink py-0.5 placeholder:text-on-surface-variant/50"
                    />
                    {p.errors.role && <ChalkCircle />}
                  </div>
                  {p.errors.role && <ErrorBanner id="role-error">{`Every film needs a role. Even yours. ${p.errors.role}`}</ErrorBanner>}
                </div>

                {/* Director */}
                <div className="bg-surface-container-lowest px-3 py-2 rounded flex flex-col">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-widest flex items-center gap-1">
                      <Sym name="person" className="text-[13px] text-gold" />
                      DIRECTOR (CANDIDATE)
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-label-caps uppercase bg-surface-container px-2 py-0.5 rounded text-gold">
                      <Sym name="lock" className="text-[11px]" />
                      DIRECTOR&apos;S CHAIR
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-0.5 border-b border-outline-variant/30">
                    <span className="font-title-lg text-[16px] text-paper font-bold truncate">{firstName}</span>
                    <span className="text-on-surface-variant text-[11px] italic shrink-0">That&apos;s you, superstar</span>
                  </div>
                </div>

                {/* Info grid */}
                <div aria-hidden className="grid grid-cols-4 gap-2 pt-0.5 text-center">
                  <div className="p-1.5 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-[9px] text-on-surface-variant">SCENE</span>
                    <span className="font-headline-md text-[20px] text-lime leading-tight">01</span>
                  </div>
                  <div className="p-1.5 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-[9px] text-on-surface-variant">TAKE</span>
                    <span className="font-headline-md text-[20px] text-pink leading-tight">01</span>
                  </div>
                  <div className="p-1.5 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-[9px] text-on-surface-variant">ROLL</span>
                    <span className="font-headline-md text-[20px] text-paper leading-tight">#84</span>
                  </div>
                  <div className="p-1.5 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-[9px] text-on-surface-variant">DATE</span>
                    <span suppressHydrationWarning className="font-headline-md text-[20px] text-gold leading-tight whitespace-nowrap">
                      {shortDate(todayIso())}
                    </span>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col items-center gap-1.5 pt-1">
                  <button
                    type="submit"
                    disabled={p.locked}
                    className={`w-full py-2.5 px-6 rounded-full font-title-lg text-[15px] font-bold tracking-wide uppercase flex items-center justify-center gap-2 shadow-[3px_3px_0px_#000000] hover:translate-y-0.5 active:translate-y-1 transition-all cursor-pointer disabled:cursor-wait ${p.locked ? "bg-pink text-primary" : "bg-lime text-ink"}`}
                  >
                    {p.locked ? (
                      <>
                        <span>SCENE 1 LOCKED! ROLLING...</span>
                        <Sym name="sync" className="text-[18px] animate-spin" />
                      </>
                    ) : (
                      <>
                        <span>THAT&apos;S A WRAP ON CASTING</span>
                        <Sym name="arrow_forward" className="text-[18px] font-bold" />
                      </>
                    )}
                  </button>
                  <button type="submit" disabled={p.locked} className="font-body-sm text-[11px] text-on-surface-variant hover:text-paper hover:underline transition-all cursor-pointer disabled:cursor-wait">
                    Skip &amp; edit later in script notes
                  </button>
                </div>
              </div>
            </form>
            <div aria-hidden className="mt-2 text-center text-outline-variant text-[10px] font-mono tracking-widest flex items-center justify-center gap-2">
              <span className="text-lime">[+]</span>
              <span>STAND HERE FOR CLOSE-UP</span>
              <span className="text-lime">[+]</span>
            </div>
          </div>
        </div>
      </main>

      <footer aria-hidden className="w-full bg-surface-container-lowest border-t border-border-dark overflow-hidden relative z-20 py-1.5">
        <div className="w-full flex items-center h-3"></div>
      </footer>
    </div>
  );
}
