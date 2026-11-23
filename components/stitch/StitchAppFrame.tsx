"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { flashToast } from "@/components/ui/Toast";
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
  s09: "s09 bg-background font-body-md text-on-surface antialiased selection:bg-lime selection:text-ink",
  s10: "s10 bg-background font-body-md text-on-surface antialiased selection:bg-lime selection:text-ink",
};
const MAIN: Record<Screen, string> = {
  s04: "relative pt-[72px] min-h-screen bg-ink max-w-[1440px] px-space-xl py-space-xl max-sm:px-4",
  s06: "relative pt-24 min-h-screen bg-ink max-w-[1440px] px-space-xl pb-16 max-sm:px-4",
  s07: "relative pt-[72px] min-h-screen bg-ink max-w-[1440px] px-space-xl py-space-xl max-sm:px-4",
  s09: "relative pt-[72px] min-h-screen bg-background w-full px-space-lg max-sm:px-4",
  s10: "relative pt-[72px] min-h-screen bg-background w-full px-space-lg max-sm:px-4",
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
      <a href="#main" className="sr-only z-[90] rounded-md bg-lime px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>

      {/* Phone only: backdrop behind the slide-out sidebar. */}
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <Sidebar open={open} onClose={() => setOpen(false)} userName={userName} jobs={jobs} current={current} pathname={pathname} />

      <div className="pl-[260px] max-lg:pl-0">
        <Header
          variant={screen === "s09" || screen === "s10" ? "b" : "a"}
          title={pageTitle(pathname)}
          interviewHref={interviewHref}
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
        "fixed left-0 top-0 bottom-0 w-[260px] bg-[#0c0f0d] border-r border-[#242C27] z-50 flex flex-col justify-between overflow-y-auto select-none p-4 max-lg:transition-transform max-lg:duration-200 motion-reduce:transition-none " +
        (open ? "max-lg:translate-x-0" : "max-lg:-translate-x-full max-lg:invisible")
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2 pt-1 px-1">
          <span aria-hidden className="material-symbols-outlined text-lime text-[24px]">auto_awesome</span>
          <Link href="/app" className="font-headline-md text-[28px] tracking-wide text-primary uppercase leading-none">OFFERAZI</Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto w-8 h-8 rounded-full flex items-center justify-center text-[#8d937b] hover:text-primary lg:hidden"
          >
            <span aria-hidden className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <Link
          href="/app/new"
          className="w-full flex items-center justify-center gap-1.5 bg-lime hover:bg-lime/90 text-ink font-body-md text-[14px] font-bold py-2.5 px-4 rounded-full transition-all cursor-pointer shadow-[0_2px_8px_rgba(198,255,61,0.2)]"
        >
          <span aria-hidden className="material-symbols-outlined text-[18px] font-bold text-ink">add</span>
          <span>Add a job</span>
        </Link>

        <nav aria-label="Jobs and prep steps" className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center justify-between px-1">
              <span className="font-label-caps text-[11px] tracking-widest text-[#8d937b] uppercase font-bold">MY JOBS</span>
              <span className="font-label-caps text-[10px] bg-[#1d201e] text-[#8d937b] border border-[#242C27] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                {jobs.length} ACTIVE
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              {jobs.length === 0 && <p className="px-2.5 py-2 font-body-sm text-[12px] text-[#8d937b]">No jobs yet.</p>}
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
                      className="relative bg-[#161B18] border-l-2 border-lime p-2.5 rounded-lg text-primary cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-body-md text-[13px] font-bold text-lime truncate">{name}</span>
                        <span className="font-body-sm text-[11px] text-[#8d937b]">{j.role || "Role not set"}</span>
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
                    className="p-2.5 rounded-lg text-primary hover:bg-[#161B18]/60 cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-md text-[13px] font-bold text-on-surface truncate">{name}</span>
                      <span className="font-body-sm text-[11px] text-[#8d937b]">{j.role || "Role not set"}</span>
                    </div>
                    <span className="font-label-caps text-[9px] bg-[#1d201e] text-[#8d937b] border border-[#242C27] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider shrink-0">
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
                <span className="font-label-caps text-[11px] tracking-widest text-[#8d937b] uppercase font-bold">PREP STEPS</span>
              </div>
              <div className="flex flex-col gap-1">
                {STEPS.map((s, i) => {
                  const href = stepHref(current.job.id, s);
                  const isCurrent = pathname.startsWith(href);
                  const locked = s === "scorecard" && !current.scorecardUnlocked;
                  const done = current.progress[s] === "done";
                  const label = `${i + 1}. ${STEP_META[s].label}`;
                  if (locked) {
                    return (
                      <div
                        key={s}
                        aria-disabled="true"
                        title="Finish a mock round first"
                        className="group relative flex items-center justify-between px-2 py-2 rounded-lg text-[#8d937b]/60 cursor-not-allowed"
                      >
                        <div className="flex items-center gap-2.5">
                          <span aria-hidden className="material-symbols-outlined text-[17px]">{STEP_ICON[s]}</span>
                          <span className="font-body-sm text-[13px]">{label}</span>
                        </div>
                        <span aria-hidden className="material-symbols-outlined text-[16px]">lock</span>
                        <span className="sr-only">(locked: finish a mock round first)</span>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute top-full left-2 z-10 mt-1 hidden rounded-md border border-[#242C27] bg-[#161B18] px-2 py-1 font-body-sm text-[11px] whitespace-nowrap text-on-surface group-hover:block"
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
                      className="flex items-center justify-between px-2 py-2 rounded-lg text-on-surface hover:bg-[#161B18] transition-all group"
                    >
                      <div className="flex items-center gap-2.5">
                        <span aria-hidden className="material-symbols-outlined text-[17px] text-[#8d937b] group-hover:text-primary">{STEP_ICON[s]}</span>
                        <span className="font-body-sm text-[13px] font-medium text-on-surface">{label}</span>
                      </div>
                      {done ? (
                        <>
                          <span aria-hidden className="material-symbols-outlined text-[17px] text-lime">check_circle</span>
                          <span className="sr-only">(done)</span>
                        </>
                      ) : isCurrent ? (
                        <div aria-hidden className="w-2 h-2 rounded-full bg-lime shadow-[0_0_8px_#C6FF3D]"></div>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </nav>
      </div>

      <Link href="/app/settings" className="pt-4 pb-2 border-t border-[#242C27] flex items-center gap-3 px-1">
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
          <span aria-hidden className="material-symbols-outlined text-[#0F1210] text-[18px]">person</span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-body-sm text-[13px] font-bold text-primary truncate leading-snug">{userName}</span>
          <div className="flex items-center gap-1.5">
            <span className="font-body-sm text-[11px] text-lime font-medium leading-none">Candidate • Ready</span>
          </div>
        </div>
      </Link>
    </aside>
  );
}

/* Two Stitch header styles: "a" from 04/06/07, "b" from 09/10. */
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
  interviewHref: string;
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
      className="w-9 h-9 rounded-lg border border-border-dark flex items-center justify-center text-on-surface shrink-0 lg:hidden"
      aria-label="Open menu"
      aria-expanded={menuOpen}
      aria-controls="app-sidebar"
    >
      <span aria-hidden className="material-symbols-outlined text-[20px]">menu</span>
    </button>
  );

  if (variant === "a") {
    return (
      <header className="fixed top-0 left-[260px] max-lg:left-0 right-0 h-[72px] bg-ink border-b border-border-dark z-40 px-space-xl max-sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-space-sm min-w-0">
          {menuBtn}
          <span className="font-title-lg text-title-lg text-primary font-bold truncate" data-testid="topbar-title">{title}</span>
          <span className="font-sticker-label text-[12px] bg-gold text-ink px-2 py-0.5 rounded -rotate-2 font-bold max-sm:hidden">MAIN CHARACTER</span>
        </div>
        <div className="flex items-center gap-space-md">
          <Link
            href={interviewHref}
            aria-label="Start mock interview"
            className="flex items-center gap-space-xs bg-lime text-ink font-body-md text-body-md font-bold px-space-md py-space-sm rounded-xl shadow-[0_3px_0_0_#000000] hover:bg-lime/90 transition-all"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">play_arrow</span>
            <span className="max-sm:hidden">Start mock interview</span>
          </Link>
          <AccountMenu userName={userName} className="w-8 h-8 rounded-full bg-primary flex items-center justify-center" />
        </div>
      </header>
    );
  }
  return (
    <header className="fixed top-0 left-[260px] max-lg:left-0 right-0 h-[72px] bg-ink z-40 border-b border-border-dark flex items-center justify-between gap-2 px-space-lg max-sm:px-4">
      <div className="flex items-center gap-space-md min-w-0">
        {menuBtn}
        <span className="font-title-lg text-title-lg text-on-surface font-bold truncate" data-testid="topbar-title">{title}</span>
        <span className="inline-block px-space-sm py-[2px] bg-gold text-ink font-sticker-label text-sticker-label rotate-[-2deg] rounded-sm uppercase tracking-wider shadow-[2px_2px_0px_#000000] max-sm:hidden">MAIN CHARACTER</span>
      </div>
      <div className="flex items-center gap-space-md">
        <Link
          href={interviewHref}
          aria-label="Start mock interview"
          className="flex items-center gap-space-xs bg-lime text-ink font-title-md text-title-md px-space-md py-space-sm rounded-full shadow-[2px_2px_0px_#000000] hover:bg-primary-fixed-dim transition-all active:scale-[0.98]"
        >
          <span aria-hidden className="material-symbols-outlined text-[20px] fill-current">play_arrow</span>
          <span className="max-sm:hidden">Start mock interview</span>
        </Link>
        <AccountMenu
          userName={userName}
          className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 cursor-pointer hover:ring-2 hover:ring-lime transition-all"
        />
      </div>
    </header>
  );
}

/* The Stitch person circle, turned into the account menu. */
function AccountMenu({ userName, className }: { userName: string; className: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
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
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={className}
      >
        <span aria-hidden className="material-symbols-outlined text-on-primary text-[18px]">person</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg border border-border-dark bg-[#161B18] shadow-[2px_2px_0_0_#000000]">
          <p className="truncate border-b border-border-dark px-4 py-3 font-body-sm text-[13px] font-bold text-primary">{userName}</p>
          <Link
            role="menuitem"
            href="/app/settings"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-3 font-body-sm text-[13px] text-on-surface hover:bg-[#1d201e]"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">settings</span> Settings
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={logout}
            disabled={busy}
            className="flex w-full items-center gap-2 px-4 py-3 text-left font-body-sm text-[13px] text-on-surface hover:bg-[#1d201e]"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">logout</span> {busy ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
