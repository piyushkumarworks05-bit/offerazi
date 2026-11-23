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
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <label
          htmlFor={id}
          className={cn("font-label-caps text-label-caps uppercase", tone === "paper" ? "text-on-paper" : "text-on-surface")}
        >
          {label}
          {optional && (
            <span className={cn("ml-1 font-body-sm text-body-sm normal-case", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant")}>
              (optional)
            </span>
          )}
        </label>
        {labelRight}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className={cn("flex items-start gap-1 font-body-sm text-body-sm font-semibold", tone === "paper" ? "text-[#c53030]" : "text-pink")}>
          <Icon name="error" className="mt-px text-[14px]" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={cn("font-body-sm text-body-sm", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant")}>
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
    "w-full rounded-lg px-4 font-body-md text-body-md outline-none transition-colors",
    "focus-visible:ring-2 focus-visible:ring-lime/60",
    tone === "paper"
      ? "bg-white text-on-paper placeholder:text-on-paper-muted/70 border-2 border-paper-line"
      : "bg-surface-container text-on-surface placeholder:text-on-surface-variant/40 focus:bg-surface-container-high",
    invalid && (tone === "paper" ? "border-[#c53030]" : "ring-2 ring-pink/70"),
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
            className={cn("pointer-events-none absolute left-3.5 text-[20px]", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant")}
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
          className={cn(fieldClasses(tone, !!error), "py-3", icon && "pl-11", prefix && "pl-14", isPassword && "pr-12", className)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className={cn("absolute right-2 grid size-9 place-items-center rounded-md transition-colors", tone === "paper" ? "text-on-paper-muted" : "text-on-surface-variant hover:text-on-surface")}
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
      <label htmlFor={id} className={cn("flex cursor-pointer select-none items-start gap-2.5 font-body-sm text-body-sm", tone === "paper" ? "text-on-paper" : "text-on-surface-variant")}>
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-px size-4 shrink-0 cursor-pointer rounded accent-lime"
        />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`${id}-error`} role="alert" className={cn("pl-7 font-body-sm text-body-sm font-semibold", tone === "paper" ? "text-[#c53030]" : "text-pink")}>
          {error}
        </p>
      )}
    </div>
  );
}
