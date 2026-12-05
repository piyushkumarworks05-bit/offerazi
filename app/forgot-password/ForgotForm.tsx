"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import { AuthTitle } from "@/components/marketing/AuthCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/validation";

/** Request a password-reset email. Same message whether or not the email has an account. */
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
    <div id="view-forgot">
      <AuthTitle title="Happens to the best of us." sub="Enter your email and we'll send you a link to choose a new password." />
      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          error={error}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          onBlur={() => setError(validateEmail(email))}
        />
        <Button type="submit" size="lg" loading={submitting} className="w-full">
          Send reset link
        </Button>
      </form>
      {sent && (
        <p role="status" id="forgot-success-msg" className="mt-4 rounded-field bg-good/15 p-3 text-center text-sm text-good-fg">
          If that email has an account, the link is on its way. Check your inbox and spam folder.
        </p>
      )}
      <p className="mt-6 border-t border-line pt-5 text-center text-sm">
        <Link className="font-semibold text-link hover:underline" href="/login">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
