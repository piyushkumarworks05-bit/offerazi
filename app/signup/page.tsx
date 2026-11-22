import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { getUser } from "@/lib/supabase/server";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignupPage() {
  if (await getUser()) redirect("/app");
  return (
    <PublicPage>
      <SignupForm />
    </PublicPage>
  );
}
