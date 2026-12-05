"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/ui/Toast";
import { AuthTitle } from "@/components/marketing/AuthCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";
import { validatePassword } from "@/lib/validation";

/** Choose a new password after following the email link. */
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
    <div>
      <AuthTitle title="New password, same star." sub="Choose a new password for your account." />
      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate>
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((x) => ({ ...x, password: null }));
          }}
          onBlur={() => setErrors((x) => ({ ...x, password: validatePassword(password) }))}
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          error={errors.confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            if (errors.confirm) setErrors((x) => ({ ...x, confirm: null }));
          }}
          onBlur={() => confirm && setErrors((x) => ({ ...x, confirm: confirmError() }))}
        />
        <Button type="submit" size="lg" loading={submitting} className="w-full">
          Save new password
        </Button>
      </form>
    </div>
  );
}
