"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { flashToast, useToast } from "@/components/ui/Toast";
import { routeAfterAuth } from "@/lib/after-auth";
import { createClient } from "@/lib/supabase/client";
import { validateEmail } from "@/lib/validation";

export function LoginForm({ next, linkError }: { next: string | null; linkError: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [failed, setFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
    const { href, warning } = await routeAfterAuth(supabase, data.user.id, next);
    if (warning) flashToast(warning, "error");
    router.replace(href);
    router.refresh();
  }

  return (
    <>
      <h1 className="font-display text-5xl leading-none text-fg-strong uppercase">Back for your close-up?</h1>
      <p className="mt-3 text-sm text-muted">
        Pick up right where you left off. Your tailored prep, scripts and Naisha debriefs are waiting.
      </p>

      {(failed || linkError) && (
        <div role="alert" className="mt-5 flex items-start gap-2 rounded-field border-2 border-danger bg-danger-bg p-3 text-sm">
          <Icon name="error" className="mt-0.5 text-danger" />
          {failed ? (
            <p>
              <span className="font-bold">Email or password doesn&apos;t match.</span> Check for typos, or{" "}
              <Link href="/forgot-password" className="font-bold underline">
                reset your password
              </Link>
              .
            </p>
          ) : (
            <p>That link has expired or was already used. Log in, or request a new reset link.</p>
          )}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((x) => ({ ...x, email: null }));
          }}
          onBlur={() => setErrors((x) => ({ ...x, email: validateEmail(email) }))}
          error={errors.email}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((x) => ({ ...x, password: null }));
          }}
          onBlur={() => setErrors((x) => ({ ...x, password: password ? null : "Enter your password." }))}
          error={errors.password}
          labelRight={
            <Link href="/forgot-password" className="font-mono text-[11px] font-bold text-lime uppercase hover:underline">
              Forgot password?
            </Link>
          }
        />
        <Button type="submit" size="lg" iconRight="arrow_forward" loading={submitting} className="w-full">
          Enter prep rehearsal
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New protagonist in town?{" "}
        <Link href="/start" className="font-bold text-lime hover:underline">
          Upload your CV to start ↗
        </Link>
      </p>
    </>
  );
}
