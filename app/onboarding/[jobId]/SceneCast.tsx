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
  if (error) return <span className="font-mono text-xs text-pink-fg font-bold animate-pulse">REQUIRED!</span>;
  if (value.trim() !== initial.trim()) return <span className="font-mono text-xs text-lime-fg font-bold">EDITED</span>;
  if (!initial.trim()) return null;
  // Guessed data is never "confirmed": say where it came from and ask the user to check it.
  return (
    <span data-testid="guess-badge" className={`font-body-sm text-xs font-semibold text-right ${parsedClass}`}>
      {parsedLabel}
    </span>
  );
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
    <div id={id} role="alert" className="mt-1 p-2 bg-pink-deep text-primary-fg rounded flex items-center gap-2">
      <Sym name="error" className="icon-sm" />
      <span className="font-body-sm text-xs font-semibold">{children}</span>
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
    <div className="bg-ink font-body-md text-on-surface relative min-h-dvh flex flex-col selection:bg-lime selection:text-ink-fg">
      <div aria-hidden className="fixed inset-0 pointer-events-none film-grain z-0 opacity-40"></div>
      <div aria-hidden className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)] z-0"></div>

      <header className="top-0 left-0 w-full z-50 bg-ink/90 backdrop-blur-xl border-b border-border-dark relative">
        <div className="h-14 max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sym name="auto_awesome" className="text-lime-fg icon-md animate-pulse" />
            <Link href="/app" className="font-headline-md text-headline-md tracking-wide text-primary-fg uppercase select-none flex items-center gap-2">
              OFFERAZI<span aria-hidden className="inline-block w-2 h-2 rounded-full bg-pink"></span>
            </Link>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-surface-container-lowest px-3 py-1 rounded-full border border-border-dark shadow-[2px_2px_0px_var(--c-shadow)]">
            <ol aria-label="Setup scenes" className="flex items-center gap-1">
              {SCENES.map((s, i) => (
                <li key={s.label} className="flex items-center gap-1">
                  {i > 0 && (
                    <span aria-hidden className="text-outline-variant text-xs select-none mr-1">
                      /
                    </span>
                  )}
                  <span
                    aria-current={i === 0 ? "step" : undefined}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-label-caps uppercase ${i === 0 ? "bg-pink-deep text-primary-fg font-bold" : "text-on-surface-variant"}`}
                  >
                    <Sym name={s.icon} className="icon-sm" />
                    <span>
                      SCENE {i + 1}: {s.label}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden lg:inline-flex items-center px-3 py-1 bg-surface-container-high rounded text-lime-fg font-label-caps text-label-caps tracking-caps border border-outline-variant/40 shadow-[1px_1px_0px_var(--c-shadow)]">
              <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-lime mr-2 animate-ping"></span>PRE-PRODUCTION {"//"} STAGE-01
            </div>
            <HelpButton
              label="Help"
              className="flex items-center gap-1 font-body-sm text-body-sm text-on-surface-variant hover:text-primary-fg transition-colors cursor-pointer"
              labelClassName="hidden lg:inline font-semibold text-xs"
            >
              <p className="font-bold text-paper-fg mb-1">Scene 1: who&apos;s hiring, for what?</p>
              <p>We read the company and the role from your job description. Fix either one if it&apos;s wrong, then press &ldquo;That&apos;s a wrap on casting&rdquo;.</p>
              <p className="mt-2 text-on-surface-variant">Next you&apos;ll pick your interview date, then we build your prep.</p>
            </HelpButton>
            <div title={p.name} className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <Sym name="person" className="text-on-primary icon-sm" />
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
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full shadow-[1px_1px_0px_var(--c-shadow)]">
                <span aria-hidden className="w-2 h-2 rounded-full bg-pink animate-pulse"></span>
                <span className="font-label-caps text-xs text-on-surface uppercase tracking-caps">SLATE PRE-FLIGHT</span>
              </div>
              <span className="text-on-surface-variant text-xs font-mono">ROLL {rollOf(p.jobId)}</span>
            </div>
            <div aria-hidden className="flex items-center gap-2 font-mono text-xs text-pink-fg shrink-0">
              <span className="inline-block w-2 h-2 rounded-full bg-pink animate-ping"></span>
              <span suppressHydrationWarning>REC [●] {timecode}</span>
            </div>
            <div aria-hidden className="flex items-center gap-2 shrink-0">
              {SCENES.map((s, i) => (
                <span key={s.label} className="flex items-center gap-2">
                  {i > 0 && <span className="text-on-surface-variant text-xs">→</span>}
                  <span
                    className={`flex items-center gap-2 px-3 py-1 rounded-full ${i === 0 ? "bg-pink-deep text-primary-fg shadow-[1px_1px_0px_var(--c-shadow)]" : "bg-surface-container-high text-on-surface-variant opacity-75"}`}
                  >
                    <Sym name={i === 2 ? "military_tech" : s.icon} className="icon-sm" />
                    <span className={`font-label-caps text-xs tracking-caps uppercase ${i === 0 ? "font-bold" : ""}`}>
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
                <div className="bg-lime text-ink-fg font-sticker-label text-sticker-label px-3 py-1 rounded shadow-[3px_3px_0px_var(--c-shadow)] flex items-center gap-1 border border-ink-edge">
                  <Sym name="volume_up" className="icon-sm" />• CLAP!
                </div>
              </div>
              {/* Clapper stick */}
              <div aria-hidden className="w-full h-9 bg-ink rounded-t-lg overflow-hidden flex items-center relative shadow-[0_4px_12px_rgba(0,0,0,0.6)] border-b border-border-dark origin-bottom-left -rotate-2">
                <div className="absolute left-3 top-2 w-2.5 h-2.5 rounded-full bg-outline-variant shadow-[inset_1px_1px_1px_var(--c-shadow)]"></div>
              </div>

              {/* Slate body */}
              <div className="w-full bg-card-dark rounded-b-xl px-6 py-4 shadow-[6px_6px_0px_var(--c-shadow)] flex flex-col gap-3 relative border border-border-dark">
                <div className="flex items-center justify-between border-b border-dashed border-outline-variant/60 pb-2">
                  <div>
                    <div className="font-headline-md text-xl text-paper-fg tracking-wide uppercase leading-none">OFFERAZI SLATE</div>
                    <div className="font-label-caps text-xs text-lime-fg uppercase tracking-caps mt-0.5 font-bold">SCENE 01 {"//"} AUDITION TAKES</div>
                  </div>
                  <div aria-hidden className="text-right">
                    <span className="font-label-caps text-xs text-gold-fg uppercase block tracking-caps">CAM-A • 4K</span>
                    <span className="font-display-number text-sm text-primary-fg font-mono">24 FPS</span>
                  </div>
                </div>

                {/* Company */}
                <div className="bg-surface-container-lowest px-3 py-2 rounded flex flex-col">
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="font-label-caps text-xs text-on-surface-variant uppercase tracking-caps flex items-center gap-1" htmlFor="company-input">
                      <Sym name="domain" className="icon-sm text-lime-fg" />
                      PRODUCTION (COMPANY)
                    </label>
                    <Badge error={!!p.errors.company} value={p.company} initial={p.initialCompany} parsedClass="text-lime-fg/90" parsedLabel="We read this from your link — check it" />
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
                      className="w-full bg-transparent text-paper-fg font-title-lg text-base focus:text-lime-fg focus:outline-none transition-colors border-b border-outline-variant/60 focus:border-lime py-1 placeholder:text-on-surface-variant/50"
                    />
                    {p.errors.company && <ChalkCircle />}
                  </div>
                  {p.errors.company && <ErrorBanner id="company-error">{`Every film needs a studio. ${p.errors.company}`}</ErrorBanner>}
                </div>

                {/* Role */}
                <div className="bg-surface-container-lowest px-3 py-2 rounded flex flex-col relative transition-all">
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="font-label-caps text-xs text-on-surface-variant uppercase tracking-caps flex items-center gap-1" htmlFor="role-input">
                      <Sym name="work" className="icon-sm text-pink-fg" />
                      ROLE TITLE (CHARACTER)
                    </label>
                    <Badge error={!!p.errors.role} value={p.role} initial={p.initialRole} parsedClass="text-gold-fg" parsedLabel="We read this from the job post — check it" />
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
                      className="w-full bg-transparent text-paper-fg font-title-lg text-base focus:text-pink-fg focus:outline-none transition-colors border-b border-outline-variant/60 focus:border-pink py-1 placeholder:text-on-surface-variant/50"
                    />
                    {p.errors.role && <ChalkCircle />}
                  </div>
                  {p.errors.role && <ErrorBanner id="role-error">{`Every film needs a role. Even yours. ${p.errors.role}`}</ErrorBanner>}
                </div>

                {/* Director */}
                <div className="bg-surface-container-lowest px-3 py-2 rounded flex flex-col">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-caps flex items-center gap-1">
                      <Sym name="person" className="icon-sm text-gold-fg" />
                      DIRECTOR (CANDIDATE)
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-label-caps uppercase bg-surface-container px-2 py-1 rounded text-gold-fg">
                      <Sym name="lock" className="icon-sm" />
                      DIRECTOR&apos;S CHAIR
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-1 border-b border-outline-variant/30">
                    <span className="font-title-lg text-base text-paper-fg font-bold truncate">{firstName}</span>
                    <span className="text-on-surface-variant text-xs italic shrink-0">That&apos;s you, superstar</span>
                  </div>
                </div>

                {/* Info grid */}
                <div aria-hidden className="grid grid-cols-4 gap-2 pt-1 text-center">
                  <div className="p-2 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-xs text-on-surface-variant">SCENE</span>
                    <span className="font-headline-md text-xl text-lime-fg leading-tight">01</span>
                  </div>
                  <div className="p-2 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-xs text-on-surface-variant">TAKE</span>
                    <span className="font-headline-md text-xl text-pink-fg leading-tight">01</span>
                  </div>
                  <div className="p-2 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-xs text-on-surface-variant">ROLL</span>
                    <span className="font-headline-md text-xl text-paper-fg leading-tight">#84</span>
                  </div>
                  <div className="p-2 bg-surface-container-lowest rounded">
                    <span className="block font-label-caps text-xs text-on-surface-variant">DATE</span>
                    <span suppressHydrationWarning className="font-headline-md text-xl text-gold-fg leading-tight whitespace-nowrap">
                      {shortDate(todayIso())}
                    </span>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={p.locked}
                    className={`w-full h-control-lg px-6 rounded-full font-title-lg text-base font-bold tracking-caps uppercase flex items-center justify-center gap-2 shadow-[3px_3px_0px_var(--c-shadow)] hover:translate-y-0.5 active:translate-y-1 transition-all cursor-pointer disabled:cursor-wait ${p.locked ? "bg-pink-deep text-primary-fg" : "bg-lime text-ink-fg"}`}
                  >
                    {p.locked ? (
                      <>
                        <span>SCENE 1 LOCKED! ROLLING...</span>
                        <Sym name="sync" className="icon-md animate-spin" />
                      </>
                    ) : (
                      <>
                        <span>THAT&apos;S A WRAP ON CASTING</span>
                        <Sym name="arrow_forward" className="icon-md font-bold" />
                      </>
                    )}
                  </button>
                  <button type="submit" disabled={p.locked} className="tap-target font-body-sm text-xs text-on-surface-variant hover:text-paper-fg hover:underline transition-all cursor-pointer disabled:cursor-wait">
                    Skip &amp; edit later in script notes
                  </button>
                </div>
              </div>
            </form>
            <div aria-hidden className="mt-2 text-center text-outline text-xs font-mono tracking-widest flex items-center justify-center gap-2">
              <span className="text-lime-fg">[+]</span>
              <span>STAND HERE FOR CLOSE-UP</span>
              <span className="text-lime-fg">[+]</span>
            </div>
          </div>
        </div>
      </main>

      <footer aria-hidden className="w-full bg-surface-container-lowest border-t border-border-dark overflow-hidden relative z-20 py-2">
        <div className="w-full flex items-center h-3"></div>
      </footer>
    </div>
  );
}
