"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/ui/Toast";
import { AuthTitle } from "@/components/marketing/AuthCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Checkbox, Input } from "@/components/ui/Input";
import { routeAfterAuth } from "@/lib/after-auth";
import { createClient } from "@/lib/supabase/client";
import { setRemember as saveRemember } from "@/lib/remember";
import { validateEmail } from "@/lib/validation";

/** Log in with email + password. Errors show on blur; a wrong password shows one plain alert. */
export function LoginForm({ next, linkError }: { next: string | null; linkError: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div id="view-login">
      <AuthTitle title="Back for your close-up?" sub="Log in to pick up your prep where you left off." />
      {(failed || linkError) && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-field border border-danger bg-danger-bg p-4">
          <Icon name="error" className="mt-0.5 icon-md text-danger" />
          <div className="min-w-0 text-sm">
            <p className="font-semibold text-fg-strong">{failed ? "Email or password doesn't match" : "That link has expired"}</p>
            <p className="mt-1 text-fg">
              {failed ? "Check for typos, or " : "It was already used or is too old. Log in, or "}
              <Link className="font-semibold text-link underline underline-offset-2" href="/forgot-password">
                {failed ? "reset your password" : "request a new reset link"}
              </Link>
              .
            </p>
          </div>
        </div>
      )}
      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((x) => ({ ...x, email: null }));
          }}
          onBlur={() => setErrors((x) => ({ ...x, email: validateEmail(email) }))}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          labelRight={
            <Link className="inline-flex min-h-tap items-center text-sm font-semibold text-link hover:underline" href="/forgot-password">
              Forgot password?
            </Link>
          }
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((x) => ({ ...x, password: null }));
          }}
          onBlur={() => setErrors((x) => ({ ...x, password: password ? null : "Enter your password." }))}
        />
        <Checkbox checked={remember} onChange={setRemember}>
          Keep me logged in on this device
        </Checkbox>
        <Button type="submit" size="lg" loading={submitting} className="w-full">
          Log in
        </Button>
      </form>
      <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
        New here?{" "}
        <Link className="font-semibold text-link hover:underline" href="/start">
          Start with your CV
        </Link>
      </p>
    </div>
  );
}
