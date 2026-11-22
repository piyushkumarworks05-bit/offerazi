"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";

type Result = { ok: true } | { ok: false; message: string };

function cleanText(v: string, max: number) {
  return v.replace(/\s+/g, " ").trim().slice(0, max);
}

/** Onboarding steps 1–2: save role, company and interview date. */
export async function saveJobDetails(
  jobId: string,
  input: { role: string; company: string; interviewDate: string | null },
): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Your session ended. Please log in again." };
  const role = cleanText(input.role, 80);
  const company = cleanText(input.company, 80);
  if (role.length < 2 || company.length < 2) return { ok: false, message: "Add the role and the company name." };
  const date = input.interviewDate && /^\d{4}-\d{2}-\d{2}$/.test(input.interviewDate) ? input.interviewDate : null;
  const supabase = await createClient();
  const { error } = await supabase
    .from("jobs")
    .update({ role_title: role, company_name: company, interview_date: date })
    .eq("id", jobId);
  if (error) return { ok: false, message: "We couldn't save that. Try again." };
  revalidatePath(`/app/jobs/${jobId}`, "layout");
  return { ok: true };
}

/** Onboarding finished: the job becomes active and onboarding never shows again for it. */
export async function finishOnboarding(jobId: string): Promise<Result> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Your session ended. Please log in again." };
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").update({ status: "active" }).eq("id", jobId);
  if (error) return { ok: false, message: "We couldn't finish setup. Try again." };
  await supabase.from("profiles").update({ onboarded: true }).eq("id", user.id);
  revalidatePath("/app", "layout");
  return { ok: true };
}
