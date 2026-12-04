"use client";

import { forwardRef, useId, useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type FieldShellProps = {
  label: string;
  error?: string | null;
  hint?: React.ReactNode;
  tone?: "dark" | "paper";
  optional?: boolean;
  className?: string;
  id: string;
  children: React.ReactNode;
  labelRight?: React.ReactNode;
};

/** Label above the field, then the field, then a hint or a kind error. */
export function FieldShell({ label, error, hint, tone = "dark", optional, className, id, children, labelRight }: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <label
          htmlFor={id}
          className={cn("font-sans text-sm font-semibold", tone === "paper" ? "text-on-paper" : "text-fg")}
        >
          {label}
          {optional && (
            <span className={cn("ml-1 font-normal", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant")}>
              (optional)
            </span>
          )}
        </label>
        {labelRight}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className={cn("flex items-start gap-1.5 font-sans text-sm", tone === "paper" ? "text-red-ink" : "text-danger")}>
          <Icon name="error" className="mt-px icon-sm" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={cn("font-sans text-sm", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function fieldClasses(tone: "dark" | "paper", invalid: boolean) {
  // Stitch fields: no border, filled surface, lighter fill on focus. The thin lime ring is only
  // for keyboard users (visible focus is a must-have).
  return cn(
    "w-full rounded-field border px-4 font-sans text-base outline-none transition-colors duration-fast ease-standard",
    "focus-visible:ring-2 focus-visible:ring-action/60",
    tone === "paper"
      ? "border-paper-line bg-white text-on-paper placeholder:text-on-paper-muted/70 focus:border-on-paper-muted"
      : "border-line bg-card-2 text-fg placeholder:text-muted/70 focus:border-muted",
    invalid && (tone === "paper" ? "border-red-ink" : "border-danger"),
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string | null;
  hint?: React.ReactNode;
  tone?: "dark" | "paper";
  optional?: boolean;
  wrapperClassName?: string;
  prefix?: string;
  labelRight?: React.ReactNode;
  /** Material Symbols icon shown inside the field on the left (Stitch style). */
  icon?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, tone = "dark", optional, wrapperClassName, className, prefix, type, labelRight, icon, ...rest },
  ref,
) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldShell label={label} error={error} hint={hint} tone={tone} optional={optional} className={wrapperClassName} id={id} labelRight={labelRight}>
      <div className="relative flex items-center">
        {icon && (
          <Icon
            name={icon}
            className={cn("pointer-events-none absolute left-3.5 text-xl", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant")}
          />
        )}
        {prefix && (
          <span className={cn("pointer-events-none absolute left-4 text-sm font-semibold", tone === "paper" ? "text-on-paper-muted" : "text-muted")}>
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldClasses(tone, !!error), "h-field", icon && "pl-12", prefix && "pl-16", isPassword && "pr-12", className)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className={cn("absolute right-1 grid size-tap place-items-center rounded-field transition-colors", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant hover:text-on-surface")}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            <Icon name={show ? "visibility_off" : "visibility"} className="icon-md" />
          </button>
        )}
      </div>
    </FieldShell>
  );
});

type TextareaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  label: string;
  error?: string | null;
  hint?: React.ReactNode;
  tone?: "dark" | "paper";
  wrapperClassName?: string;
  labelRight?: React.ReactNode;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, tone = "dark", wrapperClassName, className, labelRight, ...rest },
  ref,
) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldShell label={label} error={error} hint={hint} tone={tone} className={wrapperClassName} id={id} labelRight={labelRight}>
      <textarea
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(fieldClasses(tone, !!error), "min-h-40 resize-y py-3 leading-relaxed", className)}
        {...rest}
      />
    </FieldShell>
  );
});

export function Checkbox({
  checked,
  onChange,
  children,
  error,
  tone = "dark",
  onBlur,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  error?: string | null;
  tone?: "dark" | "paper";
  onBlur?: () => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={cn("flex cursor-pointer select-none items-start gap-3 font-sans text-sm", tone === "paper" ? "text-on-paper" : "text-muted")}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-[var(--color-action)]"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className={cn("pl-7 font-sans text-sm", tone === "paper" ? "text-red-ink" : "text-danger")}>
          {error}
        </p>
      )}
    </div>
  );
}
