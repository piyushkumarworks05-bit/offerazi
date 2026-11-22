"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { clearDraft, isDraftComplete, loadDraft, loadDraftFile } from "@/lib/draft";
import { guessCompany, guessRole } from "@/lib/guess";
import { normaliseUrl } from "@/lib/validation";

type Result = { ok: true; jobId: string } | { ok: false; reason: "no_draft" | "upload" | "insert"; message: string };

/**
 * Turns the browser draft into a real job: uploads the CV to the private bucket
 * (cvs/<userId>/...), inserts the job (RLS ties it to the user), then clears the draft.
 * The draft is only cleared once the job exists, so nothing is lost on failure.
 */
export async function createJobFromDraft(supabase: SupabaseClient<Database>, userId: string): Promise<Result> {
  const draft = loadDraft();
  const file = await loadDraftFile();
  if (!isDraftComplete(draft) || !file) {
    return { ok: false, reason: "no_draft", message: "We couldn't find your upload. Add your CV and job details again." };
  }
  const url = normaliseUrl(draft.url) ?? draft.url;
  const ext = file.name.toLowerCase().endsWith(".docx") ? "docx" : "pdf";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;

  const upload = await supabase.storage.from("cvs").upload(path, file, {
    contentType:
      ext === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    upsert: false,
  });
  if (upload.error) {
    return { ok: false, reason: "upload", message: "Your CV didn't upload. Check your connection and try again." };
  }

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      user_id: userId,
      jd_text: draft.jd.trim(),
      company_url: url,
      company_name: guessCompany(url),
      role_title: guessRole(draft.jd),
      cv_path: path,
      status: "onboarding",
    })
    .select("id")
    .single();

  if (error || !data) {
    await supabase.storage.from("cvs").remove([path]);
    return { ok: false, reason: "insert", message: "We couldn't save your job. Please try again." };
  }

  await clearDraft();
  return { ok: true, jobId: data.id };
}
