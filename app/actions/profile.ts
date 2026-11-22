"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUser } from "@/lib/supabase/server";
import { cleanPhone, validateName, validatePhone } from "@/lib/validation";

export async function updateProfile(input: { fullName: string; phone: string }) {
  const user = await getUser();
  if (!user) return { ok: false as const, message: "Please log in again." };
  const nameError = validateName(input.fullName);
  const phoneError = validatePhone(input.phone);
  if (nameError || phoneError) return { ok: false as const, message: nameError ?? phoneError ?? "Check your details." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: input.fullName.trim(), phone: cleanPhone(input.phone) })
    .eq("id", user.id);
  if (error) return { ok: false as const, message: "Couldn't save your details. Try again." };
  revalidatePath("/app", "layout");
  return { ok: true as const };
}
