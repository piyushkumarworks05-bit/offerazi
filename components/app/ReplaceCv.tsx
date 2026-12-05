"use client";

import { useId, useRef, useState } from "react";
import { replaceCv } from "@/app/actions/resume";
import { buttonClasses, type ButtonVariant } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import { validateCv } from "@/lib/validation";

/** Upload a different CV for this job (private bucket, the user's own folder), then start over. */
export function ReplaceCv({ jobId, onReplaced, variant = "lime" }: { jobId: string; onReplaced: () => void; variant?: ButtonVariant }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File | null) {
    if (busy) return;
    const problem = validateCv(file);
    if (problem || !file) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setBusy(false);
      setError("Your session ended. Please log in again.");
      return;
    }
    const ext = file.name.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
    const path = `${data.user.id}/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from("cvs").upload(path, file, {
      contentType: ext === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      upsert: false,
    });
    if (up.error) {
      setBusy(false);
      setError("Your CV didn't upload. Check your connection and try again.");
      return;
    }
    const res = await replaceCv(jobId, path);
    setBusy(false);
    if (input.current) input.current.value = "";
    if (!res.ok) {
      await supabase.storage.from("cvs").remove([path]);
      setError(res.message);
      return;
    }
    onReplaced();
  }

  return (
    <div>
      <label htmlFor={id} className={cn(buttonClasses(variant, "md"), "cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime", busy && "pointer-events-none opacity-60")}>
        <Icon name={busy ? "progress_activity" : "upload_file"} className={busy ? "animate-spin" : undefined} />
        <span>{busy ? "Uploading…" : "Replace CV"}</span>
        <input
          ref={input}
          id={id}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          aria-label="Replace CV (PDF or DOCX, up to 5 MB)"
          disabled={busy}
          onChange={(e) => void upload(e.target.files?.[0] ?? null)}
        />
      </label>
      {error && (
        <p className="mt-2 text-sm font-semibold text-pink-fg" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
