"use client";

import type { RefObject } from "react";
import { daysUntil } from "@/lib/steps";
import { HelpButton, Logo, SceneHeading, Sym, isoOf, shortDate, todayIso } from "./shared";

type Props = {
  name: string;
  company: string;
  date: string;
  notScheduled: boolean;
  error: string | null | undefined;
  saving: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onDate: (iso: string) => void;
  onTba: (on: boolean) => void;
  onBack: () => void;
  onSubmit: () => void;
};

const MONTH_NAMES = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
const DAY_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Bulbs() {
  return (
    <div aria-hidden className="flex items-center gap-2 shrink-0">
      {[0, 1, 2, 3, 4].map((b) => (
        <span key={b} className={`w-3 h-3 rounded-full ${b > 1 ? "hidden sm:inline-block" : ""} ${b % 2 ? "bg-paper/60" : "bg-gold shadow-[0_0_10px_var(--c-gold)] animate-pulse"}`}></span>
      ))}
    </div>
  );
}

function addDays(base: Date, n: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

function pace(days: number | null, tba: boolean) {
  if (tba) return "ROLLING (UNTIL THE RECRUITER CALLS)";
  if (days === null) return "PICK A DAY TO SET IT";
  if (days >= 10) return "STEADY (2 HRS/DAY)";
  if (days >= 5) return "ACCELERATED (4 HRS/DAY)";
  if (days >= 2) return "TURBO (6 HRS/DAY)";
  return "CRASH COURSE";
}

/** "2026-11-28" → "2811-2026-OFZ". */
function barcode(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}${m}-${y}-OFZ`;
}

/** Stitch 16 · Scene 2: the cinema marquee where the user picks the interview date. */
export function ScenePremiere(p: Props) {
  const firstName = p.name.split(" ")[0] || p.name;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const today = todayIso();
  // One strip of seven ticket stubs, starting tomorrow (today is still in the any-date picker).
  const week = Array.from({ length: 7 }, (_, i) => addDays(now, i + 1));
  const first = week[0];
  const last = week[6];
  const monthLabel =
    first.getMonth() === last.getMonth()
      ? `${MONTH_NAMES[first.getMonth()]} ${first.getFullYear()}`
      : `${MONTH_NAMES[first.getMonth()].slice(0, 3)} – ${MONTH_NAMES[last.getMonth()].slice(0, 3)} ${last.getFullYear()}`;

  const saturday = addDays(now, now.getDay() === 0 ? 0 : 6 - now.getDay());
  const nextMonth = new Date(now);
  nextMonth.setMonth(now.getMonth() + 1);
  const jumps = [
    { label: "THIS WEEKEND", iso: isoOf(saturday), gold: false },
    { label: "★ IN 5 DAYS (RECOMMENDED)", iso: isoOf(addDays(now, 5)), gold: true },
    { label: "IN 2 WEEKS", iso: isoOf(addDays(now, 14)), gold: false },
    { label: "NEXT MONTH", iso: isoOf(nextMonth), gold: false },
  ];

  const picked = !p.notScheduled && p.date ? p.date : "";
  const days = picked ? daysUntil(picked) : null;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        p.onSubmit();
      }}
      className="bg-black font-body-md text-on-surface antialiased min-h-dvh flex flex-col justify-between selection:bg-lime selection:text-ink-fg"
    >
      <header className="fixed top-0 left-0 w-full z-50 bg-ink border-b border-border-dark shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
        <div className="h-[72px] max-w-7xl mx-auto px-margin flex items-center justify-between gap-gutter">
          <div className="flex items-center gap-space-sm">
            <Logo />
          </div>
          <div className="hidden lg:flex items-center gap-space-md">
            <div className="flex items-center gap-space-xs font-label-caps text-label-caps text-on-surface-variant uppercase tracking-caps mr-space-sm">
              <Sym name="movie" className="icon-sm text-pink-fg" />
              <span>PRE-PRODUCTION {"//"} STAGE-02</span>
            </div>
            <ol aria-label="Setup scenes" className="flex items-center gap-space-xs bg-surface-container-low px-space-md py-space-xs rounded-full border border-border-dark">
              <li className="flex items-center gap-space-xs px-space-xs py-1 rounded font-label-caps text-label-caps text-lime-fg">
                <Sym name="check_circle" className="icon-sm font-bold text-lime-fg" />
                <span className="tracking-wide">SCENE 1: CASTING</span>
                <span className="sr-only">(done)</span>
              </li>
              <li aria-hidden className="w-3 h-px bg-border-dark"></li>
              <li aria-current="step" className="flex items-center gap-space-xs px-space-sm py-1 bg-pink-deep text-primary-fg rounded-full shadow-[0_0_12px_rgba(255,62,127,0.5)] font-label-caps text-label-caps">
                <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
                <Sym name="theaters" className="icon-sm" />
                <span className="font-bold tracking-wide">SCENE 2: PREMIERE DATE</span>
              </li>
              <li aria-hidden className="w-3 h-px bg-border-dark"></li>
              <li className="flex items-center gap-space-xs px-space-xs py-1 rounded font-label-caps text-label-caps text-outline-variant">
                <Sym name="videocam_off" className="icon-sm" />
                <span className="tracking-wide">SCENE 3: SPOTLIGHT</span>
              </li>
            </ol>
          </div>
          <div className="flex items-center gap-space-md">
            <div className="hidden sm:block">
              <HelpButton
                label="Help desk"
                className="flex items-center gap-space-xs px-space-md py-space-xs bg-surface-container hover:bg-surface-container-high text-on-surface hover:text-primary-fg transition-colors border border-border-dark rounded-full font-label-caps text-label-caps uppercase tracking-caps cursor-pointer"
                labelClassName=""
                icon="support_agent"
                iconClassName="text-base text-gold-fg"
              >
                <p className="font-bold text-paper-fg mb-1">Scene 2: when&apos;s your interview?</p>
                <p>Tap a ticket, use a quick jump, or pick any date. Don&apos;t know yet? Choose &ldquo;Release date TBA&rdquo;.</p>
                <p className="mt-2 text-on-surface-variant">The date sets your prep pace. You can go back to fix the company or role.</p>
              </HelpButton>
            </div>
            <div title={p.name} className="w-8 h-8 rounded-full bg-primary flex items-center justify-center border border-border-dark">
              <Sym name="person" className="text-on-primary icon-md" />
              <span className="sr-only">Signed in as {p.name}</span>
            </div>
          </div>
        </div>
      </header>

      <main id="main" className="w-full max-w-7xl mx-auto px-margin pt-[88px] pb-[88px] flex-1 bg-black flex flex-col justify-center">
        <div className="flex flex-col w-full relative overflow-hidden">
          <div className="gap-space-lg items-start relative pb-space-md max-w-4xl mx-auto w-full">
            <SceneHeading headingRef={p.headingRef} className="font-headline-md text-headline-md text-paper-fg uppercase tracking-wide text-center leading-none mb-space-md">
              WHEN&apos;S THE <span className="text-lime-fg drop-shadow-[0_0_14px_rgba(198,255,61,0.45)]">PREMIERE?</span>
            </SceneHeading>

            <div className="flex flex-col gap-space-md">
              {/* THE GRAND MARQUEE CHASSIS */}
              <div className="w-full bg-card-dark rounded-2xl p-space-md relative border-2 border-border-dark/80 ring-1 ring-border-dark/40 shadow-[6px_6px_0px_var(--c-shadow),0_0_25px_-4px_rgba(255,182,39,0.22),inset_0_0_20px_-2px_rgba(255,182,39,0.15)]">
                <div className="flex justify-between items-center mb-space-sm px-space-xs pb-space-xs">
                  <Bulbs />
                  <span className="font-label-caps text-label-caps text-gold-fg tracking-caps uppercase flex items-center gap-1 font-bold mx-auto sm:mx-0 text-center">
                    <Sym name="theaters" className="icon-sm" />
                    OFFERAZI CINEMA ROYALE • SCREEN 01
                  </span>
                  <Bulbs />
                </div>

                {/* BILLBOARD */}
                <div className="bg-surface-container-lowest rounded-xl p-space-md relative overflow-hidden mb-space-md shadow-inner border border-border-dark/60">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md relative z-10">
                    <div className="min-w-0">
                      <div className="font-label-caps text-xs text-gold-fg uppercase tracking-caps font-bold flex items-center gap-2 mb-2">
                        <Sym name="local_activity" className="icon-sm text-gold-fg" />
                        <span className="truncate" title={`${p.company} & OFFERAZI STUDIOS PRESENT`}>{p.company} &amp; OFFERAZI STUDIOS PRESENT</span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-headline-md text-3xl md:text-5xl text-paper-fg uppercase tracking-wide leading-tight font-black break-all">{firstName}</span>
                        <span className="font-body-sm text-xs italic text-pink-fg font-bold px-2 py-1 bg-pink/10 rounded border border-pink/30 uppercase tracking-caps">IN &amp; AS</span>
                        <span className="font-headline-md text-3xl md:text-5xl text-lime-fg uppercase tracking-wide leading-tight font-black">THE INTERVIEW</span>
                      </div>
                      <div className="font-label-caps text-xs text-on-surface-variant uppercase tracking-caps mt-3 flex items-center gap-3 flex-wrap">
                        <span className="bg-surface-container-high px-2 py-1 rounded text-paper-fg font-semibold">GENRE: SALARY HIGH JUMP</span>
                        <span aria-hidden className="text-border-dark">•</span>
                        <span className="text-gold-fg font-bold">RATED A (FOR AAJ HI KHATAM)</span>
                      </div>
                    </div>
                    <div className="flex items-center shrink-0">
                      <div aria-live="polite" className="bg-gold text-ink-fg p-3 rounded-lg shadow-[4px_4px_0px_var(--c-shadow)] flex flex-col items-center justify-center min-w-[136px] relative border border-ink-edge/20">
                        <span aria-hidden className="absolute -left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-surface-container-lowest"></span>
                        <span aria-hidden className="absolute -right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-surface-container-lowest"></span>
                        <span className="font-label-caps text-xs uppercase tracking-caps font-extrabold text-ink-fg/75">PREMIERE DATE</span>
                        <span className="font-display-number text-3xl leading-tight text-ink-fg font-extrabold my-0.5 whitespace-nowrap">
                          {p.notScheduled ? "T.B.A." : picked ? shortDate(picked) : "-- ---"}
                        </span>
                        <span className="font-sticker-label text-xs uppercase tracking-caps bg-ink text-gold-fg px-2 py-1 rounded font-bold">
                          {picked ? "AUDI 01 • LOCKED" : p.notScheduled ? "AUDI 01 • ON HOLD" : "AUDI 01 • OPEN"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CALENDAR TICKET BOARD */}
                <fieldset className="bg-surface-container p-space-md rounded-xl border border-border-dark/80 shadow-[2px_2px_0px_var(--c-shadow)] min-w-0">
                  <legend className="sr-only">Interview date</legend>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-space-md pb-space-xs border-b border-border-dark">
                    <div className="flex items-center gap-space-xs">
                      <Sym name="calendar_month" className="text-lime-fg icon-md" />
                      <span className="font-headline-md text-xl text-paper-fg uppercase tracking-wide">
                        {monthLabel} {"//"} SCHEDULE SHEET
                      </span>
                    </div>
                    <div className="flex items-center gap-space-sm font-label-caps text-xs text-on-surface-variant uppercase tracking-caps">
                      <span aria-hidden className="bg-surface-container-lowest px-2 py-1 rounded text-paper-fg font-mono border border-border-dark/60">SERIES: A-11</span>
                      <span aria-hidden>•</span>
                      <span className="text-lime-fg flex items-center gap-1 font-bold">
                        <span aria-hidden className="w-2 h-2 rounded-full bg-lime animate-pulse"></span> SELECT PREMIERE DAY
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:grid sm:grid-cols-7 gap-3 text-center overflow-x-auto sm:overflow-visible no-scrollbar -mx-2 px-2 -my-3 py-3 sm:m-0 sm:p-0">
                    {week.map((d, i) => {
                      const iso = isoOf(d);
                      const selected = iso === picked;
                      const wd = DAY_SHORT[d.getDay()];
                      const sunday = d.getDay() === 0;
                      const label = `${LONG_DAYS[d.getDay()]} ${d.getDate()} ${MONTH_NAMES[d.getMonth()].toLowerCase()}`;
                      if (selected) {
                        return (
                          <button
                            key={iso}
                            type="button"
                            aria-pressed
                            aria-label={label}
                            onClick={() => p.onDate(iso)}
                            className="w-[76px] shrink-0 sm:w-auto bg-lime text-ink-fg rounded-lg border-2 border-primary-edge p-2 flex flex-col items-center justify-between relative shadow-[0_0_16px_rgba(198,255,61,0.6)] ring-2 ring-lime -translate-y-1 hover:-translate-y-1.5 hover:shadow-[0_0_22px_rgba(198,255,61,0.85)] active:scale-95 transition-all duration-fast overflow-visible h-24"
                          >
                            <span aria-hidden className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-surface-container border-r border-primary-edge z-10"></span>
                            <span aria-hidden className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-surface-container border-l border-primary-edge z-10"></span>
                            <span aria-hidden className="absolute -top-2.5 -right-2 bg-pink-deep text-primary-fg text-xs font-sticker-label px-2 py-1 rounded-full uppercase tracking-caps font-extrabold shadow-[2px_2px_0px_var(--c-shadow)] z-20 flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-primary animate-ping"></span>LOCKED
                            </span>
                            <span aria-hidden className="font-label-caps text-xs tracking-caps text-ink-fg uppercase font-extrabold">{wd}</span>
                            <span aria-hidden className="w-full border-b border-dashed border-ink-edge/40 my-1"></span>
                            <span aria-hidden className="font-headline-md text-xl leading-none text-ink-fg font-bold">{d.getDate()}</span>
                            <span aria-hidden className="font-sticker-label text-xs text-ink-fg font-extrabold uppercase bg-ink/10 px-2 py-1 rounded whitespace-nowrap">HIT ★</span>
                          </button>
                        );
                      }
                      const fast = i === 1;
                      return (
                        <button
                          key={iso}
                          type="button"
                          aria-pressed={false}
                          aria-label={label}
                          onClick={() => p.onDate(iso)}
                          className={`w-[76px] shrink-0 sm:w-auto bg-paper text-ink-fg rounded-lg border border-border-dark p-2 flex flex-col items-center justify-between relative shadow-[2px_2px_0px_var(--c-shadow)] hover:shadow-[4px_4px_0px_var(--c-shadow)] hover:-translate-y-1 transition-all duration-fast active:scale-95 h-24 ${
                            fast ? "hover:border-orange" : sunday ? "hover:border-pink" : "hover:border-lime"
                          }`}
                        >
                          <span aria-hidden className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-surface-container border-r border-border-dark"></span>
                          <span aria-hidden className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-surface-container border-l border-border-dark"></span>
                          <span aria-hidden className={`font-label-caps text-xs tracking-caps uppercase font-bold ${sunday ? "text-pink-fg" : "text-ink-fg/75"}`}>
                            {wd}
                          </span>
                          <span aria-hidden className="w-full border-b border-dashed border-ink-edge/20 my-1"></span>
                          <span aria-hidden className="font-headline-md text-xl leading-none text-ink-fg font-normal">{d.getDate()}</span>
                          {i === 0 ? (
                            <span aria-hidden className="font-sticker-label text-xs text-pink-fg bg-pink/10 px-2 py-1 rounded font-bold uppercase tracking-tight">RUSH</span>
                          ) : fast ? (
                            <span aria-hidden className="font-sticker-label text-xs text-orange-fg bg-orange/20 px-2 py-1 rounded font-bold uppercase tracking-tight">FAST</span>
                          ) : (
                            <span aria-hidden className="font-label-caps text-xs text-ink-fg/60 uppercase tracking-caps font-semibold">OPEN</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* QUICK JUMP */}
                  <div className="mt-space-md pt-space-sm border-t border-border-dark flex items-center gap-2 flex-wrap">
                    <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-caps mr-1">QUICK JUMP:</span>
                    {jumps.map((j) => (
                      <button
                        key={j.label}
                        type="button"
                        aria-pressed={j.iso === picked}
                        onClick={() => p.onDate(j.iso)}
                        className={`tap-target inline-flex h-chip items-center px-3 font-label-caps text-label-caps uppercase rounded-full transition-all ${
                          j.gold
                            ? "bg-gold text-ink-fg font-bold shadow-[2px_2px_0px_var(--c-shadow)] hover:bg-paper"
                            : "bg-surface-container-high hover:bg-surface-container-highest text-paper-fg border border-border-dark/60"
                        }`}
                      >
                        {j.label}
                      </button>
                    ))}
                  </div>

                  {/* ANY DATE + TBA, in the same pill style */}
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <label htmlFor="premiere-date" className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-caps mr-1">
                      OR PICK ANY DATE:
                    </label>
                    <input
                      id="premiere-date"
                      type="date"
                      min={today}
                      value={picked}
                      aria-invalid={!!p.error}
                      aria-describedby={p.error ? "date-error" : undefined}
                      onChange={(e) => e.target.value && p.onDate(e.target.value)}
                      className="px-space-sm py-1 bg-surface-container-high text-paper-fg font-label-caps text-label-caps uppercase rounded-full border border-border-dark/60 focus:border-lime focus:outline-none [color-scheme:dark]"
                    />
                    <label
                      className={`relative cursor-pointer px-space-sm py-1 font-label-caps text-label-caps uppercase rounded-full transition-all flex items-center gap-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lime ${
                        p.notScheduled ? "bg-orange text-ink-fg font-bold shadow-[2px_2px_0px_var(--c-shadow)]" : "bg-surface-container-high hover:bg-surface-container-highest text-paper-fg border border-border-dark/60"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={p.notScheduled}
                        onChange={(e) => p.onTba(e.target.checked)}
                        aria-label="Release date TBA: not scheduled yet"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Sym name={p.notScheduled ? "check_circle" : "hourglass_empty"} className="icon-sm" />
                      RELEASE DATE TBA
                    </label>
                  </div>

                  {p.error && (
                    <div id="date-error" role="alert" className="mt-space-sm p-2 bg-pink-deep text-primary-fg rounded flex items-center gap-2">
                      <Sym name="error" className="icon-sm" />
                      <span className="font-body-sm text-body-sm font-semibold">{p.error}</span>
                    </div>
                  )}
                </fieldset>

                {/* TICKET DISPATCH STRIP */}
                <div className="mt-space-md pt-space-xs flex flex-col sm:flex-row items-center justify-between text-on-surface-variant font-mono text-xs gap-2 border-t border-border-dark/60">
                  <div aria-hidden className="flex items-center gap-space-xs">
                    <Sym name="qr_code_2" className="text-lime-fg icon-sm" />
                    <span>BARCODE: ||| | ||||| || ||| {barcode(picked || today)}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-space-sm">
                    <span className="text-gold-fg font-bold">PREP PACE: {pace(days, p.notScheduled)}</span>
                    <span aria-hidden>•</span>
                    <span>ZERO CLASH DETECTED</span>
                  </div>
                </div>
              </div>

              {/* GRADE CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                {[
                  ["S", "bg-sky/20 text-sky-fg", "5-DAY PACE", "The Goldilocks sweet spot (4 hrs/day)"],
                  ["A", "bg-orange/20 text-orange-fg", "10-DAY ARC", "Full depth + behavioral drills"],
                  ["F", "bg-pink/20 text-pink-fg", "NIGHT BEFORE", "Disaster. High BP cutting chai"],
                ].map(([grade, tone, title, sub]) => (
                  <div key={grade} className="bg-surface-container-low p-space-sm rounded-lg flex items-center gap-space-sm border border-border-dark/60">
                    <div aria-hidden className={`w-8 h-8 rounded flex items-center justify-center font-black font-title-md shrink-0 ${tone}`}>
                      {grade}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-caps text-label-caps text-paper-fg font-bold uppercase tracking-caps">
                        <span className="sr-only">Grade {grade}: </span>
                        {title}
                      </span>
                      <span className="font-body-sm text-xs text-on-surface-variant">{sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 w-full z-40 bg-ink/95 backdrop-blur-md border-t border-border-dark">
        <div className="h-topbar max-w-content mx-auto px-page flex items-center justify-between gap-gutter">
          <button
            type="button"
            onClick={p.onBack}
            disabled={p.saving}
            className="flex h-control-md items-center gap-2 px-4 text-on-surface-variant hover:text-primary-fg hover:bg-surface-container transition-all rounded-full font-label-caps text-label-caps uppercase tracking-caps disabled:opacity-50"
          >
            <Sym name="arrow_back" className="icon-sm" />
            <span>BACK</span>
          </button>
          <div aria-hidden className="hidden md:flex items-center gap-space-sm px-space-md py-space-xs bg-surface-container-lowest rounded-full border border-border-dark">
            <span className="w-2 h-2 rounded-full bg-lime animate-pulse"></span>
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-caps">OFFERAZI ARCHIVES • SCENE 02: SCHEDULING • ZERO SPOILERS</span>
          </div>
          <button
            type="submit"
            disabled={p.saving}
            aria-busy={p.saving}
            className="flex h-control-md items-center gap-2 px-6 bg-lime text-ink-fg hover:bg-white hover:text-ink-fg font-title-md text-title-md font-bold uppercase rounded-full shadow-[0_0_20px_rgba(198,255,61,0.35)] transition-all duration-fast active:scale-95 disabled:cursor-wait disabled:opacity-80"
          >
            <span className="font-label-caps text-label-caps tracking-caps">{p.saving ? "SAVING…" : "BUILD MY PREP"}</span>
            <Sym name={p.saving ? "progress_activity" : "arrow_forward"} className={`icon-md ${p.saving ? "animate-spin" : ""}`} />
          </button>
        </div>
      </footer>
    </form>
  );
}
