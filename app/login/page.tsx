import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { AuthCard } from "@/components/marketing/AuthCard";
import { getUser } from "@/lib/supabase/server";
import { safeNext } from "@/lib/validation";
import { LoginForm } from "./LoginForm";
import Link from "next/link";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  if (await getUser()) redirect(safeNext(next) ?? "/app");
  return (
    <PublicPage
      right={
        <Link href="/start" className="rounded-md px-3 py-2 text-sm font-semibold hover:text-lime">
          Upload your CV
        </Link>
      }
    >
      <AuthCard>
        <LoginForm next={safeNext(next)} linkError={error === "link"} />
      </AuthCard>
    </PublicPage>
  );
}
