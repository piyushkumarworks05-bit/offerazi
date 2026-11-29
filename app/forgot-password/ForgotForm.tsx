"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import { StitchFieldError } from "@/components/stitch/StitchFieldError";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/validation";

/** Copied exactly from Stitch 03-login ("STATE 3: FORGOT PASSWORD"), wired to Supabase. */
export function ForgotForm() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const err = validateEmail(email);
    setError(err);
    if (err) return;
    setSubmitting(true);
    const { error: apiError } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setSubmitting(false);
    if (apiError) {
      toast(
        apiError.status === 429 ? "Too many reset emails. Wait a few minutes and try again." : "We couldn't send the email. Please try again.",
        "error",
      );
      return;
    }
    // Same message whether or not the email exists (privacy).
    setSent(true);
  }

  return (
    <div className="flex flex-col" id="view-forgot">
      <div className="mb-2">
        <h1 className="font-headline-lg text-headline-lg text-paper-fg uppercase tracking-tight leading-none">
          HAPPENS TO THE <span className="text-gold-fg">BEST OF US.</span>
        </h1>
      </div>
      <p className="font-body-md text-body-md text-on-surface-variant mb-6">
        Enter the email tied to your prep dossier and we&apos;ll dispatch an instant magic script reset straight to your inbox.
      </p>
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-2">
          <label className="font-label-caps text-label-caps text-on-surface" htmlFor="input-recovery-email">
            YOUR RECOVERY EMAIL
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none icon-md">mark_email_unread</span>
            <input
              className="w-full bg-surface-container rounded-field pl-12 pr-4 h-field font-body-md text-body-lg text-on-surface placeholder:text-on-surface-variant/40 focus:bg-surface-container-high transition-colors"
              id="input-recovery-email"
              placeholder="piyush@example.com"
              required
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              aria-invalid={!!error}
              aria-describedby={error ? "input-recovery-email-error" : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              onBlur={() => setError(validateEmail(email))}
            />
          </div>
          <StitchFieldError id="input-recovery-email-error" msg={error} />
        </div>
        <div className="pt-2">
          <button
            className="w-full bg-lime hover:brightness-110 active:scale-[0.99] text-ink-fg font-sticker-label text-sticker-label uppercase h-control-lg rounded-full transition-all duration-fast flex items-center justify-center gap-2 shadow-[0_4px_0_0_var(--c-ink)]"
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
          >
            <span>DISPATCH RESET LINK</span>
            <span className={`material-symbols-outlined text-[20px]${submitting ? " animate-spin" : ""}`}>
              {submitting ? "progress_activity" : "outgoing_mail"}
            </span>
          </button>
        </div>
      </form>
      {sent && (
        <div role="status" className="mt-4 p-3 bg-surface-container rounded-lg text-center font-body-sm text-body-sm text-lime-fg" id="forgot-success-msg">
          ★ Reset token dispatched! Check spam or inbox within 60 seconds.
        </div>
      )}
      <div className="mt-6 pt-2 text-center">
        <Link className="font-title-md text-title-md text-on-surface-variant hover:text-paper-fg inline-flex items-center gap-1 transition-colors" href="/login">
          <span className="material-symbols-outlined icon-md">arrow_back</span>
          Back to safe log in
        </Link>
      </div>
    </div>
  );
}
