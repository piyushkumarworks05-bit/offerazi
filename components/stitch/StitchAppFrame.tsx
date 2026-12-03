"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/ui/Toast";
import { applyLook, savedLook } from "@/lib/look";
import { createClient } from "@/lib/supabase/client";
import { STEPS, STEP_META, stepHref, type ProgressMap, type Step } from "@/lib/steps";

export type ChromeJob = {
  id: string;
  company: string;
  role: string;
  status: string;
  interviewDate: string | null;
};

export type ChromeProps = {
  userName: string;
  jobs: ChromeJob[];
  /** The job being viewed (null on Settings / Add a job). */
  current: null | {
    job: ChromeJob;
    progress: ProgressMap;
    scorecardUnlocked: boolean;
    readiness: number;
  };
  children: React.ReactNode;
};

/* Sidebar step icons, exactly as in Stitch 06. */
const STEP_ICON: Record<Step, string> = {
  overview: "grid_view",
  resume: "description",
  company: "apartment",
  questions: "forum",
  interview: "mic",
  scorecard: "insert_chart",
};

/*
 * Which Stitch screen a route copies. The wrapper and <main> classes come
 * straight from that screen's code.html (body classes + main element).
 * Pages with no Stitch design use the Overview (06) frame.
 */
type Screen = "s04" | "s06" | "s07" | "s09" | "s10";
const ROOT: Record<Screen, string> = {
  s04: "s04 bg-ink font-body-md text-on-surface antialiased",
  s06: "s06 bg-ink font-body-md text-on-surface antialiased",
  s07: "s07 bg-ink font-body-md text-on-surface antialiased",
  s09: "s09 bg-background font-body-md text-on-surface antialiased selection:bg-lime selection:text-ink-fg",
  s10: "s10 bg-background font-body-md text-on-surface antialiased selection:bg-lime selection:text-ink-fg",
};
const MAIN: Record<Screen, string> = {
  s04: "relative pt-[calc(var(--spacing-topbar)+2rem)] pb-16 min-h-screen bg-ink px-page",
  s06: "relative pt-[calc(var(--spacing-topbar)+2rem)] pb-16 min-h-screen bg-ink px-page",
  s07: "relative pt-[calc(var(--spacing-topbar)+2rem)] pb-16 min-h-screen bg-ink px-page",
  s09: "relative pt-[calc(var(--spacing-topbar)+2rem)] pb-16 min-h-screen bg-background w-full px-page",
  s10: "relative pt-[calc(var(--spacing-topbar)+2rem)] pb-16 min-h-screen bg-background w-full px-page",
};

function screenFor(pathname: string): Screen {
  const step = pathname.split("/")[4];
  if (step === "resume") return "s04";
  if (step === "company") return "s07";
  if (step === "questions") return "s09";
  if (step === "scorecard") return "s10";
  return "s06";
}

function initials(text: string) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function pageTitle(pathname: string): string {
  if (pathname.startsWith("/app/settings")) return "Settings";
  if (pathname.startsWith("/app/new")) return "Add a job";
  const step = pathname.split("/")[4];
  return step && step in STEP_META ? STEP_META[step as Step].title : "Offerazi";
}

export function StitchAppFrame({ userName, jobs, current, children }: ChromeProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const screen = screenFor(pathname);

  // Close the phone menu on navigation and on Escape.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const interviewJob = current?.job ?? jobs.find((j) => j.status === "active") ?? null;
  const interviewHref = interviewJob ? stepHref(interviewJob.id, "interview") : "/app/new";

  return (
    <div className={ROOT[screen]}>
      <a href="#main" className="sr-only z-[90] rounded-md bg-lime px-4 py-2 font-bold text-ink-fg focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>

      {/* Phone only: backdrop behind the slide-out sidebar. */}
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <Sidebar open={open} onClose={() => setOpen(false)} userName={userName} jobs={jobs} current={current} pathname={pathname} />

      <div className="pl-sidebar max-lg:pl-0">
        <Header
          variant={screen === "s09" || screen === "s10" ? "b" : "a"}
          title={pageTitle(pathname)}
          interviewHref={pathname.split("/")[4] === "interview" ? null : interviewHref}
          userName={userName}
          onMenu={() => setOpen(true)}
          menuButtonRef={menuButton}
          menuOpen={open}
        />
        <main id="main" className={MAIN[screen]}>
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  open,
  onClose,
  userName,
  jobs,
  current,
  pathname,
}: {
  open: boolean;
  onClose: () => void;
  userName: string;
  jobs: ChromeJob[];
  current: ChromeProps["current"];
  pathname: string;
}) {
  return (
    <aside
      id="app-sidebar"
      aria-label="App navigation"
      className={
        "fixed left-0 top-0 bottom-0 w-sidebar bg-sidebar border-r border-line z-50 flex flex-col justify-between overflow-y-auto select-none p-4 max-lg:transition-transform max-lg:duration-fast motion-reduce:transition-none " +
        (open ? "max-lg:translate-x-0" : "max-lg:-translate-x-full max-lg:invisible")
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 pt-1 px-1">
          <span aria-hidden className="material-symbols-outlined text-lime-fg icon-lg">auto_awesome</span>
          <Link href="/app" className="font-headline-md text-3xl tracking-wide text-primary-fg uppercase leading-none">OFFERAZI</Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto -mr-2 size-tap rounded-full flex items-center justify-center text-outline hover:text-primary-fg lg:hidden"
          >
            <span aria-hidden className="material-symbols-outlined icon-md">close</span>
          </button>
        </div>
        <Link
          href="/app/new"
          className="w-full flex items-center justify-center gap-2 bg-lime hover:bg-lime/90 text-ink-fg font-body-md text-sm font-bold h-control-md px-4 rounded-full transition-all cursor-pointer shadow-[0_2px_8px_rgba(198,255,61,0.2)]"
        >
          <span aria-hidden className="material-symbols-outlined icon-md font-bold text-ink-fg">add</span>
          <span>Add a job</span>
        </Link>

        <nav aria-label="Jobs and prep steps" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center justify-between px-1">
              <span className="font-label-caps text-xs tracking-caps text-outline uppercase font-bold">MY JOBS</span>
              <span className="font-label-caps text-xs bg-card-2 text-outline border border-line px-2 py-1 rounded-full font-bold uppercase tracking-caps">
                {jobs.length} ACTIVE
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {jobs.length === 0 && <p className="px-3 py-2 font-body-sm text-xs text-outline">No jobs yet.</p>}
              {jobs.map((j) => {
                const active = current?.job.id === j.id;
                const href = j.status === "onboarding" ? `/onboarding/${j.id}` : stepHref(j.id, "overview");
                const name = `${initials(j.company || "Job")} ${j.company || "Untitled job"}`;
                if (active) {
                  return (
                    <Link
                      key={j.id}
                      href={href}
                      aria-current="true"
                      className="relative bg-card border-l-2 border-lime px-3 py-2 min-h-tap rounded-lg text-primary-fg cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-body-md text-sm font-bold text-lime-fg truncate" title={j.company || undefined}>{name}</span>
                        <span className="font-body-sm text-xs text-outline">{j.role || "Role not set"}</span>
                      </div>
                      <div aria-hidden className="w-3.5 h-3.5 rounded-full border-2 border-lime flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-lime"></div>
                      </div>
                    </Link>
                  );
                }
                return (
                  <Link
                    key={j.id}
                    href={href}
                    className="px-3 py-2 min-h-tap rounded-lg text-primary-fg hover:bg-card/60 cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-md text-sm font-bold text-on-surface truncate" title={j.company || undefined}>{name}</span>
                      <span className="font-body-sm text-xs text-outline">{j.role || "Role not set"}</span>
                    </div>
                    <span className="font-label-caps text-xs bg-card-2 text-outline border border-line px-2 py-1 rounded font-bold uppercase tracking-caps shrink-0">
                      {j.status === "onboarding" ? "DRAFT" : "SAVED"}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {current && (
            <div className="flex flex-col gap-2 pt-2">
              <div className="px-1">
                <span className="font-label-caps text-xs tracking-caps text-outline uppercase font-bold">PREP STEPS</span>
              </div>
              <div className="flex flex-col gap-1">
                {STEPS.map((s, i) => {
                  const href = stepHref(current.job.id, s);
                  const isCurrent = pathname.startsWith(href);
                  const locked = s === "scorecard" && !current.scorecardUnlocked;
                  const done = current.progress[s] === "done";
                  const label = i === 0 ? STEP_META[s].label : `${i}. ${STEP_META[s].label}`;
                  if (locked) {
                    return (
                      <div
                        key={s}
                        aria-disabled="true"
                        title="Finish a mock round first"
                        className="group relative flex items-center justify-between px-2 min-h-tap rounded-lg text-outline/60 cursor-not-allowed"
                      >
                        <div className="flex items-center gap-3">
                          <span aria-hidden className="material-symbols-outlined icon-sm">{STEP_ICON[s]}</span>
                          <span className="font-body-sm text-sm">{label}</span>
                        </div>
                        <span aria-hidden className="material-symbols-outlined icon-sm">lock</span>
                        <span className="sr-only">(locked: finish a mock round first)</span>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute top-full left-2 z-10 mt-1 hidden rounded-md border border-line bg-card px-2 py-1 font-body-sm text-xs whitespace-nowrap text-on-surface group-hover:block"
                        >
                          Finish a mock round first
                        </span>
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={s}
                      href={href}
                      aria-current={isCurrent ? "page" : undefined}
                      className="flex items-center justify-between px-2 min-h-tap rounded-lg text-on-surface hover:bg-card transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <span aria-hidden className="material-symbols-outlined icon-sm text-outline group-hover:text-primary-fg">{STEP_ICON[s]}</span>
                        <span className="font-body-sm text-sm font-medium text-on-surface">{label}</span>
                      </div>
                      {done ? (
                        <>
                          <span aria-hidden className="material-symbols-outlined icon-sm text-lime-fg">check_circle</span>
                          <span className="sr-only">(done)</span>
                        </>
                      ) : isCurrent ? (
                        <div aria-hidden className="w-2 h-2 rounded-full bg-lime shadow-[0_0_8px_var(--c-lime)]"></div>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </nav>
      </div>

      <Link href="/app/settings" className="mt-4 pt-4 pb-2 min-h-tap border-t border-line flex items-center gap-3 px-1">
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
          <span aria-hidden className="material-symbols-outlined text-ink-fg icon-md">person</span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-body-sm text-sm font-bold text-primary-fg truncate leading-snug" title={userName}>{userName}</span>
          <div className="flex items-center gap-2">
            <span className="font-body-sm text-xs text-lime-fg font-medium leading-none">Candidate • Ready</span>
          </div>
        </div>
      </Link>
    </aside>
  );
}

/* Header tint follows Stitch: "a" from 04/06/07, "b" from 09/10. */
function Header({
  variant,
  title,
  interviewHref,
  userName,
  onMenu,
  menuButtonRef,
  menuOpen,
}: {
  variant: "a" | "b";
  title: string;
  /** null on the interview page itself, where "Enter the room" is the one main button. */
  interviewHref: string | null;
  userName: string;
  onMenu: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  menuOpen: boolean;
}) {
  const menuBtn = (
    <button
      ref={menuButtonRef}
      type="button"
      onClick={onMenu}
      className="size-tap -ml-1 rounded-lg border border-border-dark flex items-center justify-center text-on-surface shrink-0 lg:hidden"
      aria-label="Open menu"
      aria-expanded={menuOpen}
      aria-controls="app-sidebar"
    >
      <span aria-hidden className="material-symbols-outlined icon-md">menu</span>
    </button>
  );

  // One header for every app page (polish pass): same height, left edge, CTA shape and
  // account button. Only the per-screen look (title tint, sticker shadow) follows Stitch.
  const a = variant === "a";
  return (
    <header className="fixed top-0 left-sidebar max-lg:left-0 right-0 h-topbar bg-ink border-b border-border-dark z-40 px-page flex items-center justify-between gap-2">
      <div className="flex items-center gap-3 min-w-0">
        {menuBtn}
        <span className={"font-title-lg text-title-lg font-bold truncate " + (a ? "text-primary-fg" : "text-on-surface")} data-testid="topbar-title">
          {title}
        </span>
        <span
          className={
            "inline-flex h-tag items-center px-2 bg-gold text-ink-fg font-sticker-label text-xs font-bold uppercase tracking-caps rounded-tag -rotate-2 max-sm:hidden " +
            (a ? "" : "shadow-[2px_2px_0px_var(--c-shadow)]")
          }
        >
          MAIN CHARACTER
        </span>
      </div>
      <div className="flex items-center gap-3">
        {/* Secondary on purpose: each page's own lime button is the one main action. */}
        {interviewHref && (
          <Link
            href={interviewHref}
            aria-label="Start mock interview"
            className="flex items-center justify-center gap-2 h-control-md min-w-tap px-4 max-sm:px-0 rounded-full bg-surface-container-high text-on-surface border border-border-dark hover:bg-surface-bright font-body-md text-sm font-bold transition-all duration-fast ease-standard active:scale-[0.98]"
          >
            <span aria-hidden className="material-symbols-outlined icon-md text-lime-fg">play_arrow</span>
            <span className="max-sm:hidden">Start mock interview</span>
          </Link>
        )}
        <AccountMenu
          userName={userName}
          className="tap-target w-9 h-9 rounded-full bg-primary flex items-center justify-center shrink-0 cursor-pointer hover:ring-2 hover:ring-lime transition-all duration-fast"
        />
      </div>
    </header>
  );
}

/* The Stitch person circle, turned into the account menu. */
function AccountMenu({ userName, className }: { userName: string; className: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function switchLook() {
    const { look, mode } = savedLook();
    const next = look === "pro" ? "filmi" : "pro";
    applyLook(next, mode);
    setOpen(false);
    router.refresh(); // pages that show the choice (Settings) re-read the cookie
    toast(next === "pro" ? "Pro look on. Pick dark or light in Settings." : "Filmi look on.", "success");
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    await createClient().auth.signOut();
    flashToast("Logged out. See you at the premiere.", "info");
    router.replace("/login");
    router.refresh();
  }

  return (
    <div ref={wrap} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        onClick={() => {
          setIsPro(savedLook().look === "pro");
          setOpen((o) => !o);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={className}
      >
        <span aria-hidden className="material-symbols-outlined text-on-primary icon-md">person</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg border border-border-dark bg-card shadow-[2px_2px_0_0_var(--c-shadow)]">
          <p className="truncate border-b border-border-dark px-4 py-3 font-body-sm text-sm font-bold text-primary-fg" title={userName}>{userName}</p>
          <Link
            role="menuitem"
            href="/app/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-3 font-body-sm text-sm text-on-surface hover:bg-card-2"
          >
            <span aria-hidden className="material-symbols-outlined icon-md">settings</span> Settings
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={switchLook}
            className="flex w-full items-center gap-2 px-4 py-3 text-left font-body-sm text-sm text-on-surface hover:bg-card-2"
          >
            <span aria-hidden className="material-symbols-outlined icon-md">contrast</span>
            {isPro ? "Switch to Filmi look" : "Switch to Pro look"}
          </button>
          <button
            role="menuitem"
            type="button"
            onClick={logout}
            disabled={busy}
            className="flex w-full items-center gap-2 px-4 py-3 text-left font-body-sm text-sm text-on-surface hover:bg-card-2"
          >
            <span aria-hidden className="material-symbols-outlined icon-md">logout</span> {busy ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
