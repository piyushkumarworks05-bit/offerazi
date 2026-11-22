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
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className={cn("font-mono text-[11px] font-bold uppercase tracking-widest", tone === "paper" ? "text-on-paper" : "text-fg")}
        >
          {label}
          {optional && (
            <span className={cn("ml-1 normal-case tracking-normal", tone === "paper" ? "text-on-paper-muted" : "text-muted")}>
              (optional)
            </span>
          )}
        </label>
        {labelRight}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className={cn("flex items-start gap-1 text-xs font-semibold", tone === "paper" ? "text-[#c53030]" : "text-danger")}>
          <Icon name="error" className="mt-px text-[14px]" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={cn("text-xs", tone === "paper" ? "text-on-paper-muted" : "text-muted")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function fieldClasses(tone: "dark" | "paper", invalid: boolean) {
  return cn(
    "w-full rounded-field border-2 px-4 text-sm outline-none transition-colors",
    "focus-visible:outline-none focus:border-sky focus:ring-2 focus:ring-sky/40",
    tone === "paper"
      ? "bg-white text-on-paper placeholder:text-on-paper-muted/70 border-paper-line"
      : "bg-card-2 text-fg placeholder:text-muted border-line",
    invalid && (tone === "paper" ? "border-[#c53030]" : "border-danger"),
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
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, tone = "dark", optional, wrapperClassName, className, prefix, type, labelRight, ...rest },
  ref,
) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <FieldShell label={label} error={error} hint={hint} tone={tone} optional={optional} className={wrapperClassName} id={id} labelRight={labelRight}>
      <div className="relative flex items-center">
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
          className={cn(fieldClasses(tone, !!error), "h-12", prefix && "pl-14", isPassword && "pr-12", className)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className={cn("absolute right-2 grid size-9 place-items-center rounded-md", tone === "paper" ? "text-on-paper-muted" : "text-muted")}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            <Icon name={show ? "visibility_off" : "visibility"} className="text-[20px]" />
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
      <label htmlFor={id} className={cn("flex cursor-pointer items-start gap-3 text-sm", tone === "paper" ? "text-on-paper" : "text-fg")}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--c-lime)]"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className={cn("pl-8 text-xs font-semibold", tone === "paper" ? "text-[#c53030]" : "text-danger")}>
          {error}
        </p>
      )}
    </div>
  );
}
