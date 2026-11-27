"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/ui/Toast";
import { StitchFieldError } from "@/components/stitch/StitchFieldError";
import { routeAfterAuth } from "@/lib/after-auth";
import { createClient } from "@/lib/supabase/client";
import { setRemember as saveRemember } from "@/lib/remember";
import { validateEmail } from "@/lib/validation";

/** Copied exactly from Stitch 03-login ("STANDARD / ERROR LOGIN" state), wired to Supabase. */
export function LoginForm({ next, linkError }: { next: string | null; linkError: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [failed, setFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [remember, setRemember] = useState(true);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const next_ = { email: validateEmail(email), password: password ? null : "Enter your password." };
    setErrors(next_);
    if (next_.email || next_.password) return;

    setSubmitting(true);
    setFailed(false);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      setSubmitting(false);
      if (error?.status === 429) toast("Too many tries. Wait a minute and try again.", "error");
      else if (error?.code === "email_not_confirmed") toast("Confirm your email first. Check your inbox for the link.", "info");
      else setFailed(true);
      return;
    }
    saveRemember(remember);
    const { href, warning } = await routeAfterAuth(supabase, data.user.id, next);
    if (warning) flashToast(warning, "error");
    router.replace(href);
    router.refresh();
  }

  return (
    <div className="flex flex-col" id="view-login">
      <div className="mb-2">
        <h1 className="font-headline-lg text-headline-lg text-paper uppercase tracking-tight leading-none">
          BACK FOR YOUR <span className="text-lime">CLOSE-UP?</span>
        </h1>
      </div>
      <p className="font-body-md text-body-md text-on-surface-variant mb-6">
        Pick up right where you left off. Your tailored prep, role scripts, and Naisha debriefs are waiting.
      </p>
      {(failed || linkError) && (
        <div role="alert" className="mb-6 p-4 rounded-lg bg-surface-container-highest shadow-md flex items-start gap-3" id="error-alert-box">
          <span className="material-symbols-outlined text-pink icon-lg flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
            error
          </span>
          <div className="flex-1">
            <p className="font-title-md text-title-md text-pink">{failed ? "Email or password doesn't match" : "That link has expired"}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              {failed ? "Check for typos, or " : "It was already used or is too old. Log in, or "}
              <Link className="text-lime font-title-md hover:underline inline" href="/forgot-password">
                {failed ? "reset your password" : "request a new reset link"}
              </Link>
              .
            </p>
          </div>
        </div>
      )}
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-2">
          <label className="font-label-caps text-label-caps text-on-surface flex items-center justify-between" htmlFor="input-email">
            <span>REGISTERED WORK EMAIL</span>
            <span className="text-on-surface-variant font-body-sm text-body-sm">e.g. name@company.com</span>
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none icon-md">alternate_email</span>
            <input
              className="w-full bg-surface-container rounded-field pl-12 pr-4 h-field font-body-md text-body-lg text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:bg-surface-container-high transition-colors"
              id="input-email"
              placeholder="your.email@domain.com"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "input-email-error" : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((x) => ({ ...x, email: null }));
              }}
              onBlur={() => setErrors((x) => ({ ...x, email: validateEmail(email) }))}
            />
          </div>
          <StitchFieldError id="input-email-error" msg={errors.email} />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="font-label-caps text-label-caps text-on-surface" htmlFor="input-password">
              SECURITY SCRIPT (PASSWORD)
            </label>
            <Link className="tap-target font-label-caps text-label-caps text-gold hover:text-lime transition-colors" href="/forgot-password">
              FORGOT PASSWORD?
            </Link>
          </div>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none icon-md">lock</span>
            <input
              className="w-full bg-surface-container rounded-field pl-12 pr-12 h-field font-body-md text-body-lg text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:bg-surface-container-high transition-colors"
              id="input-password"
              placeholder="••••••••••••"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "input-password-error" : undefined}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((x) => ({ ...x, password: null }));
              }}
              onBlur={() => setErrors((x) => ({ ...x, password: password ? null : "Enter your password." }))}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-1 size-tap rounded-full text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center"
              type="button"
              onClick={() => setShowPassword((v) => !v)}
            >
              <span className="material-symbols-outlined icon-md" id="eye-icon">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          <StitchFieldError id="input-password-error" msg={errors.password} />
        </div>
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 rounded bg-surface-container accent-lime cursor-pointer"
              type="checkbox"
            />
            <span className="font-body-sm text-body-sm text-on-surface-variant">Stay logged in on this box-office machine</span>
          </label>
        </div>
        <div className="pt-2">
          <button
            className="w-full bg-lime hover:brightness-110 active:scale-[0.99] text-ink font-sticker-label text-sticker-label uppercase h-control-lg rounded-full transition-all duration-fast flex items-center justify-center gap-2 shadow-[0_4px_0_0_#0F1210]"
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
          >
            <span>ENTER PREP REHEARSAL</span>
            <span className={`material-symbols-outlined text-[20px]${submitting ? " animate-spin" : ""}`}>
              {submitting ? "progress_activity" : "arrow_forward"}
            </span>
          </button>
        </div>
      </form>
      <div className="mt-6 pt-6 text-center bg-surface-container/50 rounded-lg p-3">
        <span className="font-body-sm text-body-sm text-on-surface-variant">New protagonist in town? </span>
        <Link className="font-title-md text-title-md text-lime hover:underline inline-flex items-center gap-1 ml-1" href="/start">
          Upload your CV to start
          <span className="material-symbols-outlined icon-sm">north_east</span>
        </Link>
      </div>
    </div>
  );
}
