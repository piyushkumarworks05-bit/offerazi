"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";

/** "#572A-B": a film-roll code made from the job id. */
export function rollOf(jobId: string) {
  return `#${jobId.slice(0, 4).toUpperCase()}-B`;
}

/** A small "HELP" button that opens plain tips for the current scene. Escape or a click outside closes it. */
export function HelpButton({
  label,
  className,
  labelClassName,
  icon = "help",
  iconClassName = "text-[16px]",
  children,
}: {
  label: string;
  className: string;
  labelClassName: string;
  icon?: string;
  iconClassName?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => setOpen((o) => !o)} className={className}>
        <Sym name={icon} className={iconClassName} />
        <span aria-hidden className={labelClassName}>
          {label.toUpperCase()}
        </span>
      </button>
      {open && (
        <div id={id} role="dialog" aria-label={label} className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] z-[60] bg-card-dark border border-border-dark rounded-lg shadow-[4px_4px_0px_#000000] p-4 text-left font-body-sm text-[12px] leading-5 text-on-surface normal-case tracking-normal font-normal">
          {children}
        </div>
      )}
    </div>
  );
}

export type TaskKey = "cv" | "resume" | "company" | "questions";
export type TaskState = "waiting" | "running" | "done" | "failed" | "skipped";
export type Failure = { key: TaskKey; message: string } | null;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** A local date as YYYY-MM-DD. */
export function isoOf(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function todayIso() {
  return isoOf(new Date());
}

/** "2026-11-28" → "28 NOV". */
export function shortDate(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** The plain material icon, hidden from screen readers. */
export function Sym({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={`material-symbols-outlined ${className}`}>
      {name}
    </span>
  );
}

/** The logo + avatar every scene header shares. */
export function Logo({ tone = "plain" }: { tone?: "plain" | "lime" }) {
  if (tone === "lime") {
    return (
      <Link href="/app" className="font-headline-md text-headline-md tracking-wider text-lime uppercase">
        OFFERAZI
      </Link>
    );
  }
  return (
    <Link href="/app" className="flex items-center gap-space-xs group">
      <Sym name="auto_awesome" className="text-lime text-[26px] transition-transform duration-200 group-hover:rotate-12" />
      <span className="font-headline-md text-headline-md tracking-wider text-primary uppercase flex items-center gap-1.5">
        OFFERAZI
      </span>
    </Link>
  );
}

export function Avatar({ name }: { name: string }) {
  return (
    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center border border-border-dark" title={name}>
      <Sym name="person" className="text-on-primary text-[18px]" />
      <span className="sr-only">Signed in as {name}</span>
    </div>
  );
}

/** A scene title that takes focus when the scene changes (keyboard and screen-reader users land on it). */
export function SceneHeading({ headingRef, className, children }: { headingRef: RefObject<HTMLHeadingElement | null>; className: string; children: ReactNode }) {
  return (
    <h1 ref={headingRef} tabIndex={-1} className={`${className} outline-none`}>
      {children}
    </h1>
  );
}
