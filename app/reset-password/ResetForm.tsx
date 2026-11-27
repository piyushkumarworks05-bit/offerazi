"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/ui/Toast";
import { StitchFieldError } from "@/components/stitch/StitchFieldError";
import { createClient } from "@/lib/supabase/client";
import { validatePassword } from "@/lib/validation";

/**
 * No Stitch screen exists for this step. It reuses the Stitch 03-login "forgot password"
 * markup exactly (same heading, field and button classes), with two password fields.
 */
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

  const inputClass =
    "w-full bg-surface-container rounded-field pl-12 pr-4 h-field font-body-md text-body-lg text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:bg-surface-container-high transition-colors";

  return (
    <div className="flex flex-col">
      <div className="mb-2">
        <h1 className="font-headline-lg text-headline-lg text-paper uppercase tracking-tight leading-none">
          NEW SCRIPT, <span className="text-lime">SAME STAR.</span>
        </h1>
      </div>
      <p className="font-body-md text-body-md text-on-surface-variant mb-6">Choose a new password for your account. At least 8 characters.</p>
      <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
        <div className="flex flex-col gap-2">
          <label className="font-label-caps text-label-caps text-on-surface" htmlFor="input-new-password">
            NEW PASSWORD
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none icon-md">lock</span>
            <input
              className={inputClass}
              id="input-new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "input-new-password-error" : undefined}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((x) => ({ ...x, password: null }));
              }}
              onBlur={() => setErrors((x) => ({ ...x, password: validatePassword(password) }))}
            />
          </div>
          <StitchFieldError id="input-new-password-error" msg={errors.password} />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-label-caps text-label-caps text-on-surface" htmlFor="input-confirm-password">
            CONFIRM NEW PASSWORD
          </label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant pointer-events-none icon-md">lock</span>
            <input
              className={inputClass}
              id="input-confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              aria-invalid={!!errors.confirm}
              aria-describedby={errors.confirm ? "input-confirm-password-error" : undefined}
              onChange={(e) => {
                setConfirm(e.target.value);
                if (errors.confirm) setErrors((x) => ({ ...x, confirm: null }));
              }}
              onBlur={() => confirm && setErrors((x) => ({ ...x, confirm: confirmError() }))}
            />
          </div>
          <StitchFieldError id="input-confirm-password-error" msg={errors.confirm} />
        </div>
        <div className="pt-2">
          <button
            className="w-full bg-lime hover:brightness-110 active:scale-[0.99] text-ink font-sticker-label text-sticker-label uppercase h-control-lg rounded-full transition-all duration-fast flex items-center justify-center gap-2 shadow-[0_4px_0_0_#0F1210]"
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
          >
            <span>SAVE NEW PASSWORD</span>
            <span className={`material-symbols-outlined text-[20px]${submitting ? " animate-spin" : ""}`}>{submitting ? "progress_activity" : "key"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
