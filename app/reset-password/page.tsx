import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/marketing/AuthCard";
import { getUser } from "@/lib/supabase/server";
import { ResetForm } from "./ResetForm";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage() {
  // The email link signs the user in via /auth/callback first. No session = expired link.
  if (!(await getUser())) redirect("/login?error=link");
  return (
      <AuthCard>
        <ResetForm />
      </AuthCard>
  );
}
