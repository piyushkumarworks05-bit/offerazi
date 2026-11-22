"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { flashToast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { validatePassword } from "@/lib/validation";

export function ResetForm() {
  const router = useRouter();
  const toast = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null }>({});
  const [submitting, setSubmitting] = useState(false);

  const confirmError = () => (confirm === password ? null : "The two passwords don't match.");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const next = { password: validatePassword(password), confirm: confirmError() };
    setErrors(next);
    if (next.password || next.confirm) return;
    setSubmitting(true);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setSubmitting(false);
      if (error.code === "same_password") setErrors({ password: "That's your current password. Choose a new one." });
      else toast("We couldn't update your password. Request a new link and try again.", "error");
      return;
    }
    flashToast("Password updated. You're back in.");
    router.replace("/app");
    router.refresh();
  }

  return (
    <>
      <h1 className="font-display text-5xl leading-none text-fg-strong uppercase">New script, same star.</h1>
      <p className="mt-3 text-sm text-muted">Choose a new password for your account.</p>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((x) => ({ ...x, password: null }));
          }}
          onBlur={() => setErrors((x) => ({ ...x, password: validatePassword(password) }))}
          error={errors.password}
          hint="At least 8 characters."
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            if (errors.confirm) setErrors((x) => ({ ...x, confirm: null }));
          }}
          onBlur={() => confirm && setErrors((x) => ({ ...x, confirm: confirmError() }))}
          error={errors.confirm}
        />
        <Button type="submit" size="lg" icon="key" loading={submitting} className="w-full">
          Save new password
        </Button>
      </form>
    </>
  );
}
