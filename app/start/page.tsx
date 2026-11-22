import type { Metadata } from "next";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { StartForm } from "./StartForm";
import { getUser } from "@/lib/supabase/server";
import Link from "next/link";

export const metadata: Metadata = { title: "Upload your job" };

export default async function StartPage() {
  const user = await getUser();
  return (
    <PublicPage
      right={
        user ? (
          <Link href="/app" className="rounded-md px-3 py-2 text-sm font-semibold hover:text-lime">
            Back to my prep
          </Link>
        ) : undefined
      }
    >
      <StartForm userId={user?.id ?? null} />
    </PublicPage>
  );
}
