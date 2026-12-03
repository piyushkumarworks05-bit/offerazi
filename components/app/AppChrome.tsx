"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { Sticker } from "@/components/ui/Sticker";
import { flashToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import { STEPS, STEP_META, premiereLabel, stepHref, type ProgressMap, type Step } from "@/lib/steps";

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

export function AppChrome({ userName, jobs, current, children }: ChromeProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Close the mobile menu on navigation and on Escape.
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

  return (
    <div className="min-h-dvh bg-bg lg:pl-[260px]">
      <a href="#main" className="sr-only z-[90] rounded-md bg-lime px-4 py-2 font-bold text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>

      {/* Backdrop for mobile */}
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <Sidebar
        open={open}
        onClose={() => setOpen(false)}
        userName={userName}
        jobs={jobs}
        current={current}
        pathname={pathname}
      />

      <TopBar
        title={pageTitle(pathname)}
        premiere={current ? premiereLabel(current.job.interviewDate) : null}
        interviewHref={pathname.split("/")[4] === "interview" ? null : interviewJob ? stepHref(interviewJob.id, "interview") : "/app/new"}
        userName={userName}
        onMenu={() => setOpen(true)}
        menuButtonRef={menuButton}
        menuOpen={open}
      />

      <main id="main" className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-8">
        {children}
      </main>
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
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line bg-sidebar transition-transform duration-200 lg:w-[260px] lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        !open && "max-lg:invisible",
      )}
    >
      <div className="flex h-[72px] items-center justify-between px-5">
        <Logo href="/app" size="sm" />
        <button
          type="button"
          onClick={onClose}
          className="grid size-10 place-items-center rounded-md text-muted hover:bg-card-2 lg:hidden"
          aria-label="Close menu"
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="px-4">
        <ButtonLink href="/app/new" icon="add" size="md" className="w-full rounded-full">
          Add a job
        </ButtonLink>
      </div>

      <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4" aria-label="Jobs and prep steps">
        <p className="flex items-center justify-between px-2 font-mono text-[10px] font-bold tracking-widest text-muted">
          MY JOBS <span>{jobs.length} ACTIVE</span>
        </p>
        <ul className="mt-2 space-y-1">
          {jobs.length === 0 && <li className="px-2 py-2 text-sm text-muted">No jobs yet.</li>}
          {jobs.map((j) => {
            const active = current?.job.id === j.id;
            const href = j.status === "onboarding" ? `/onboarding/${j.id}` : stepHref(j.id, "overview");
            return (
              <li key={j.id}>
                <Link
                  href={href}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-field px-2 py-2 text-sm transition-colors",
                    active ? "bg-card-2 text-fg-strong" : "text-fg hover:bg-card",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-md border-2 border-black-edge font-pop text-[11px] font-bold",
                      active ? "bg-lime text-on-accent" : "bg-card-3 text-fg",
                    )}
                  >
                    {initials(j.company || "Job")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold" title={j.company || undefined}>{j.company || "Untitled job"}</span>
                    <span className="block truncate text-xs text-muted" title={j.role || undefined}>{j.role || "Role not set"}</span>
                  </span>
                  {j.status === "onboarding" && <span className="font-mono text-[9px] font-bold text-gold-fg">SETUP</span>}
                </Link>
              </li>
            );
          })}
        </ul>

        {current && (
          <>
            <p className="mt-6 flex items-center justify-between px-2 font-mono text-[10px] font-bold tracking-widest text-muted">
              PREP STEPS <span className="text-lime-fg">{current.readiness}% READY</span>
            </p>
            <ol className="mt-2 space-y-1">
              {STEPS.map((s, i) => {
                const href = stepHref(current.job.id, s);
                const isCurrent = pathname.startsWith(href);
                const locked = s === "scorecard" && !current.scorecardUnlocked;
                const done = current.progress[s] === "done";
                const label = i === 0 ? STEP_META[s].label : `${i}. ${STEP_META[s].label}`;
                if (locked) {
                  return (
                    <li key={s}>
                      <span
                        aria-disabled="true"
                        title="Finish a mock round first"
                        className="group relative flex cursor-not-allowed items-center gap-3 rounded-field px-3 py-2.5 text-sm text-muted"
                      >
                        <Icon name={STEP_META[s].icon} />
                        <span className="flex-1">{label}</span>
                        <Icon name="lock" className="text-[18px]" />
                        <span className="sr-only">(locked: finish a mock round first)</span>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute top-full left-3 z-10 mt-1 hidden rounded-md border border-line bg-card-3 px-2 py-1 text-xs whitespace-nowrap text-fg group-hover:block"
                        >
                          Finish a mock round first
                        </span>
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={s}>
                    <Link
                      href={href}
                      aria-current={isCurrent ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-field px-3 py-2.5 text-sm font-semibold transition-colors",
                        isCurrent ? "bg-lime text-on-accent" : "text-fg hover:bg-card",
                      )}
                    >
                      <Icon name={STEP_META[s].icon} />
                      <span className="flex-1">{label}</span>
                      {done && (
                        <>
                          <Icon name="check_circle" fill className={cn("text-[18px]", isCurrent ? "text-on-accent" : "text-lime-fg")} />
                          <span className="sr-only">(done)</span>
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </nav>

      <Link href="/app/settings" className="flex items-center gap-3 border-t border-line px-5 py-4 hover:bg-card">
        <span className="grid size-9 place-items-center rounded-full border-2 border-black-edge bg-violet font-pop text-xs font-bold text-on-accent">
          {initials(userName)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-fg-strong" title={userName}>{userName}</span>
          <span className="block text-xs text-muted">Settings</span>
        </span>
      </Link>
    </aside>
  );
}

function TopBar({
  title,
  premiere,
  interviewHref,
  userName,
  onMenu,
  menuButtonRef,
  menuOpen,
}: {
  title: string;
  premiere: string | null;
  /** null on the interview page itself, where "Enter the room" is the one main button. */
  interviewHref: string | null;
  userName: string;
  onMenu: () => void;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  menuOpen: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-line bg-bg/90 px-4 backdrop-blur sm:px-8">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={onMenu}
        className="grid size-10 place-items-center rounded-md border border-line lg:hidden"
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="app-sidebar"
      >
        <Icon name="menu" />
      </button>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <p className="truncate font-display text-2xl text-fg-strong uppercase sm:text-3xl" data-testid="topbar-title">
          {title}
        </p>
        {premiere && (
          <span className="hidden sm:inline-block">
            <Sticker tone="gold" rotate={-3}>
              ★ {premiere}
            </Sticker>
          </span>
        )}
      </div>
      {/* Secondary on purpose: each page's own lime button is the one main action. */}
      {interviewHref && (
        <>
          <span className="hidden sm:contents">
            <ButtonLink href={interviewHref} variant="dark" icon="play_arrow" size="sm">
              Start mock interview
            </ButtonLink>
          </span>
          <span className="contents sm:hidden">
            <ButtonLink href={interviewHref} variant="dark" icon="play_arrow" size="sm" className="px-2" aria-label="Start mock interview">
              <span className="sr-only">Start mock interview</span>
            </ButtonLink>
          </span>
        </>
      )}
      <AvatarMenu userName={userName} />
    </header>
  );
}

function AvatarMenu({ userName }: { userName: string }) {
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
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="grid size-10 place-items-center rounded-full border-2 border-black-edge bg-violet font-pop text-xs font-bold text-on-accent"
      >
        {initials(userName)}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-field border-2 border-black-edge bg-card-2 shadow-[var(--shadow-pop-lg)]">
          <p className="truncate border-b border-line px-4 py-3 text-sm font-semibold" title={userName}>{userName}</p>
          <Link role="menuitem" href="/app/settings" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-card-3">
            <Icon name="settings" /> Settings
          </Link>
          <button role="menuitem" type="button" onClick={logout} disabled={busy} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm hover:bg-card-3">
            <Icon name="logout" /> {busy ? "Logging out…" : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
}
