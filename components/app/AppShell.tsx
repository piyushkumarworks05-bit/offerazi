"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { flashToast, useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { applyLook, savedLook } from "@/lib/look";
import { createClient } from "@/lib/supabase/client";
import { STEPS, STEP_META, daysUntil, isStep, stepHref, stepNumber, type ProgressMap, type Step } from "@/lib/steps";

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

/*
 * Page-scoped CSS in app/stitch.css still hangs off these root classes (.s04 resume,
 * .s07 company, .s09 questions, .s10 scorecard, .s06 everything else) until each
 * screen is rebuilt, so the shell keeps adding them.
 */
type Screen = "s04" | "s06" | "s07" | "s09" | "s10";
const SCREEN_BY_STEP: Partial<Record<Step, Screen>> = { resume: "s04", company: "s07", questions: "s09", scorecard: "s10" };
const ROOT: Record<Screen, string> = {
  s04: "s04 bg-ink",
  s06: "s06 bg-ink",
  s07: "s07 bg-ink",
  s09: "s09 bg-background selection:bg-lime selection:text-ink-fg",
  s10: "s10 bg-background selection:bg-lime selection:text-ink-fg",
};

function stepOf(pathname: string): Step | null {
  const seg = pathname.split("/")[4];
  return seg && isStep(seg) ? seg : null;
}

function pageTitle(pathname: string): string {
  if (pathname.startsWith("/app/settings")) return "Settings";
  if (pathname.startsWith("/app/new")) return "Add a job";
  const step = stepOf(pathname);
  return step ? STEP_META[step].title : "Offerazi";
}

function initials(text: string) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase() || "?";
}

/** Plain words for the interview date: labels stay plain, Filmi voice lives in headlines. */
function interviewLabel(dateIso: string | null): string | null {
  const days = daysUntil(dateIso);
  if (days === null) return null;
  if (days > 1) return `Interview in ${days} days`;
  if (days === 1) return "Interview tomorrow";
  if (days === 0) return "Interview today";
  return "Interview date has passed";
}

export function AppShell({ userName, jobs, current, children }: ChromeProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const step = stepOf(pathname);
  const screen = (step && SCREEN_BY_STEP[step]) || "s06";

  // The phone sheet closes on navigation and on Escape (focus goes back to the menu button).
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
  const interviewHref = step === "interview" ? null : interviewJob ? stepHref(interviewJob.id, "interview") : null;

  return (
    <div className={cn(ROOT[screen], "relative isolate min-h-screen font-sans text-fg antialiased")}>
      <a
        href="#main"
        className="sr-only z-[90] rounded-full bg-action px-4 py-2 text-sm font-semibold text-on-action focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Two soft colour fields behind the sidebar, so the frosted glass has something to frost. */}
      <div aria-hidden className="glass-fields pointer-events-none fixed inset-y-0 left-0 -z-10 w-[420px] overflow-hidden max-lg:hidden">
        <div className="absolute -left-24 top-8 size-72 rounded-full bg-lime/25 blur-[80px]" />
        <div className="absolute -left-10 bottom-0 size-80 rounded-full bg-violet/25 blur-[90px]" />
      </div>

      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <Sidebar open={open} onClose={() => setOpen(false)} userName={userName} jobs={jobs} current={current} step={step} pathname={pathname} />

      <div className="lg:pl-sidebar">
        <TopBar
          job={current?.job ?? null}
          title={pageTitle(pathname)}
          interviewHref={interviewHref}
          onMenu={() => setOpen(true)}
          menuButtonRef={menuButton}
          menuOpen={open}
        />
        <main id="main" className="relative min-h-screen w-full px-page pt-[calc(var(--spacing-appbar)+2rem)] pb-16 has-[[data-bottombar]]:pb-0">
          {children}
        </main>
      </div>
    </div>
  );
}

/* ── Sidebar: the one frosted panel ─────────────────────────────────────────── */

function Sidebar({
  open,
  onClose,
  userName,
  jobs,
  current,
  step,
  pathname,
}: {
  open: boolean;
  onClose: () => void;
  userName: string;
  jobs: ChromeJob[];
  current: ChromeProps["current"];
  step: Step | null;
  pathname: string;
}) {
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);

  return (
    <aside
      id="app-sidebar"
      aria-label="App navigation"
      className={cn(
        "glass fixed top-3 bottom-3 left-3 z-50 flex w-rail flex-col overflow-y-auto rounded-panel border border-glass-line p-3",
        "max-lg:transition-[transform,visibility] max-lg:duration-slow max-lg:ease-standard motion-reduce:transition-none",
        open ? "max-lg:translate-x-0" : "max-lg:invisible max-lg:-translate-x-[calc(100%+1.5rem)]",
      )}
    >
      <div className="flex h-10 items-center justify-between pl-2">
        <Logo href="/app" size="sm" />
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="press flex size-tap items-center justify-center rounded-full text-muted hover:bg-glass-hover hover:text-fg lg:hidden"
        >
          <Icon name="close" className="icon-md" />
        </button>
      </div>

      <nav aria-label="Jobs and prep steps" className="mt-4 flex flex-col gap-4">
        <JobSwitcher jobs={jobs} current={current?.job ?? null} />

        {current && (
          <ul className="flex flex-col gap-0.5">
            {STEPS.map((s) => (
              <li key={s}>
                <StepLink
                  step={s}
                  href={stepHref(current.job.id, s)}
                  active={step === s}
                  done={s !== "overview" && current.progress[s] === "done"}
                  locked={s === "scorecard" && !current.scorecardUnlocked}
                />
              </li>
            ))}
          </ul>
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-0.5 border-t border-glass-line pt-3">
        <Link
          href="/app/settings"
          aria-current={pathname.startsWith("/app/settings") ? "page" : undefined}
          className={cn(ROW, pathname.startsWith("/app/settings") ? ROW_ACTIVE : ROW_IDLE)}
        >
          <Icon name="settings" className="icon-md text-muted" />
          Settings
        </Link>
        <AccountMenu userName={userName} />
      </div>
    </aside>
  );
}

const ROW = "press flex min-h-10 w-full items-center gap-3 rounded-[10px] px-2.5 text-sm font-medium transition-colors";
const ROW_IDLE = "text-fg hover:bg-glass-hover";
const ROW_ACTIVE = "bg-glass-active font-semibold text-fg-strong";

function StepLink({ step, href, active, done, locked }: { step: Step; href: string; active: boolean; done: boolean; locked: boolean }) {
  const n = stepNumber(step);
  const label = STEP_META[step].label;
  const marker =
    step === "overview" ? (
      <Icon name="grid_view" className="icon-md text-muted" />
    ) : done ? (
      <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full bg-action text-on-action">
        <Icon name="check" className="icon-sm font-bold" />
      </span>
    ) : (
      <span
        aria-hidden
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] leading-none font-semibold tabular-nums",
          active ? "border-fg-strong text-fg-strong" : "border-muted text-muted",
        )}
      >
        {n}
      </span>
    );

  if (locked) {
    return (
      <div aria-disabled="true" title="Finish a mock round first" className={cn(ROW, "group relative cursor-not-allowed text-muted")}>
        <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full border border-muted/50 text-[11px] font-semibold">
          {n}
        </span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <Icon name="lock" className="icon-sm" />
        <span className="sr-only">(locked: finish a mock round first)</span>
        <span
          role="tooltip"
          className="pointer-events-none absolute top-full left-2 z-10 mt-1 hidden rounded-field border border-line bg-card-3 px-2 py-1 text-xs whitespace-nowrap text-fg group-hover:block"
        >
          Finish a mock round first
        </span>
      </div>
    );
  }

  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={cn(ROW, active ? ROW_ACTIVE : ROW_IDLE)}>
      {marker}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {done && <span className="sr-only">(done)</span>}
    </Link>
  );
}

/** "Preparing for" card. Opens the list of your other jobs and "Add a job". */
function JobSwitcher({ jobs, current }: { jobs: ChromeJob[]; current: ChromeJob | null }) {
  const [open, setOpen] = useState(current === null);
  const listId = useId();
  const others = jobs.filter((j) => j.id !== current?.id);
  const date = current ? interviewLabel(current.interviewDate) : null;

  const list = (
    <ul id={listId} className="mt-1 flex flex-col gap-0.5">
      {others.map((j) => {
        const href = j.status === "onboarding" ? `/onboarding/${j.id}` : stepHref(j.id, "overview");
        return (
          <li key={j.id}>
            <Link href={href} className={cn(ROW, ROW_IDLE, "py-1.5")}>
              <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-glass-active text-[11px] font-semibold text-fg-strong">
                {initials(j.company || "Job")}
              </span>
              <span className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="truncate" title={j.company || undefined}>
                  {j.company || "Untitled job"}
                </span>
                <span className="truncate text-xs text-muted">{j.status === "onboarding" ? "Setup not finished" : j.role || "Role not set"}</span>
              </span>
            </Link>
          </li>
        );
      })}
      <li>
        <Link href="/app/new" className={cn(ROW, ROW_IDLE, "py-1.5")}>
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-dashed border-muted/60 text-muted">
            <Icon name="add" className="icon-sm" />
          </span>
          Add a job
        </Link>
      </li>
    </ul>
  );

  if (!current) {
    return (
      <div>
        <p className="px-2.5 pb-1 text-xs font-medium text-muted">Your jobs</p>
        {jobs.length === 0 && <p className="px-2.5 py-1 text-sm text-muted">No jobs yet.</p>}
        {list}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={listId}
        className="press flex w-full items-start gap-2 rounded-xl bg-glass-hover p-3 text-left transition-colors hover:bg-glass-active"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-xs font-medium text-muted">Preparing for</span>
          <span className="truncate text-sm font-semibold text-fg-strong" title={current.company || undefined}>
            {current.company || "Untitled job"}
          </span>
          <span className="truncate text-xs text-fg">{current.role || "Role not set"}</span>
          {date && <span className="mt-1 text-xs text-muted">{date}</span>}
        </span>
        <Icon name={open ? "expand_less" : "unfold_more"} className="icon-md mt-0.5 text-muted" />
        <span className="sr-only">{open ? "Hide other jobs" : "Switch job"}</span>
      </button>
      {open && list}
    </div>
  );
}

/* ── Account: avatar row at the foot of the sidebar, menu opens upward ─────── */

function AccountMenu({ userName }: { userName: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        button.current?.focus();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next]?.focus();
        e.preventDefault();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey, true);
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

  const item = "flex min-h-10 w-full items-center gap-2 px-3 text-left text-sm text-fg hover:bg-card-3 focus-visible:bg-card-3";
  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => {
          setIsPro(savedLook().look === "pro");
          setOpen((o) => !o);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Account menu"
        className={cn(ROW, ROW_IDLE, "py-1.5")}
      >
        <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-fg-strong text-[11px] font-semibold text-bg">
          {initials(userName)}
        </span>
        <span className="min-w-0 flex-1 truncate text-left" title={userName}>
          {userName}
        </span>
        <Icon name="more_horiz" className="icon-md text-muted" />
      </button>
      {open && (
        <div ref={menu} role="menu" aria-label="Account" className="absolute right-0 bottom-full left-0 z-10 mb-2 overflow-hidden rounded-xl border border-line bg-card-2 py-1 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.5)]">
          <button role="menuitem" type="button" onClick={switchLook} className={item}>
            <Icon name="contrast" className="icon-md text-muted" />
            {isPro ? "Switch to Filmi look" : "Switch to Pro look"}
          </button>
          <button role="menuitem" type="button" onClick={logout} disabled={busy} className={item}>
            <Icon name="logout" className="icon-md text-muted" />
            {busy ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Top bar: solid, 56px, breadcrumb on the left ──────────────────────────── */

function TopBar({
  job,
  title,
  interviewHref,
  onMenu,
  menuButtonRef,
  menuOpen,
}: {
  job: ChromeJob | null;
  title: string;
  /** null on the interview page, where joining the room is the one main button. */
  interviewHref: string | null;
  onMenu: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  menuOpen: boolean;
}) {
  const date = job ? interviewLabel(job.interviewDate) : null;
  const where = job ? [job.role, job.company].filter(Boolean).join(" · ") : "";
  return (
    <header className="fixed top-0 right-0 left-0 z-40 flex h-appbar items-center gap-3 border-b border-line bg-bg px-page lg:left-sidebar">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="app-sidebar"
        className="press -ml-2 flex size-tap shrink-0 items-center justify-center rounded-full text-fg hover:bg-card-2 lg:hidden"
      >
        <Icon name="menu" className="icon-md" />
      </button>

      <p className="flex min-w-0 flex-1 items-center gap-2 text-sm">
        {where && (
          <>
            <span className="truncate text-muted max-md:hidden" title={where}>
              {where}
            </span>
            <span aria-hidden className="text-muted max-md:hidden">
              /
            </span>
          </>
        )}
        <span className="shrink-0 font-semibold text-fg-strong" data-testid="topbar-title">
          {title}
        </span>
      </p>

      {date && <span className="shrink-0 text-sm text-muted max-xl:hidden">{date}</span>}
      {interviewHref && (
        <Link href={interviewHref} aria-label="Start mock interview" className={buttonClasses("secondary", "sm", "shrink-0 max-sm:px-3")}>
          <Icon name="mic" className="icon-sm" />
          <span className="max-sm:hidden">Start mock interview</span>
        </Link>
      )}
    </header>
  );
}
