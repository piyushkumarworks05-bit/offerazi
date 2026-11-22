"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/validation";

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
    <>
      <h1 className="font-display text-5xl leading-none text-fg-strong uppercase">Happens to the best of us.</h1>
      <p className="mt-3 text-sm text-muted">Enter the email tied to your prep and we&apos;ll send a reset link to your inbox.</p>
      {sent ? (
        <div role="status" className="mt-6 flex items-start gap-2 rounded-field border-2 border-lime bg-card-2 p-4 text-sm">
          <Icon name="mark_email_read" className="text-lime" />
          <p>
            If <span className="font-bold">{email.trim()}</span> has an account, a reset link is on its way. Check your inbox and spam
            folder.
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          <Input
            label="Your recovery email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            onBlur={() => setError(validateEmail(email))}
            error={error}
          />
          <Button type="submit" size="lg" icon="outgoing_mail" loading={submitting} className="w-full">
            Send reset link
          </Button>
        </form>
      )}
      <Link href="/login" className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-lime hover:underline">
        <Icon name="arrow_back" /> Back to log in
      </Link>
    </>
  );
}
