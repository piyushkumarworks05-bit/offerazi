import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/marketing/AuthCard";
import { getUser } from "@/lib/supabase/server";
import { safeNext } from "@/lib/validation";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  if (await getUser()) redirect(safeNext(next) ?? "/app");
  return (
      <AuthCard current="login">
        <LoginForm next={safeNext(next)} linkError={error === "link"} />
      </AuthCard>
  );
}
