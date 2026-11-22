"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { isDraftComplete, loadDraft } from "@/lib/draft";
import { createJobFromDraft } from "@/lib/jobs-client";
import { safeNext } from "@/lib/validation";

/**
 * Where to go after logging in:
 * 1. a safe ?next= page, 2. a waiting upload draft → new job → onboarding,
 * 3. the latest job's Overview (or its onboarding), 4. /start.
 */
export async function routeAfterAuth(
  supabase: SupabaseClient<Database>,
  userId: string,
  next: string | null,
): Promise<{ href: string; warning?: string }> {
  const safe = safeNext(next);
  if (safe) return { href: safe };

  if (isDraftComplete(loadDraft())) {
    const result = await createJobFromDraft(supabase, userId);
    if (result.ok) return { href: `/onboarding/${result.jobId}` };
    return { href: "/start", warning: result.message };
  }

  const { data: job } = await supabase
    .from("jobs")
    .select("id, status")
    .neq("status", "archived")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (job) return { href: job.status === "onboarding" ? `/onboarding/${job.id}` : `/app/jobs/${job.id}/overview` };
  return { href: "/start" };
}
