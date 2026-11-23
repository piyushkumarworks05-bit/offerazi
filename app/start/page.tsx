import type { Metadata } from "next";
import { StartForm } from "./StartForm";
import { getUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Upload your job" };

export default async function StartPage() {
  const user = await getUser();
  return <StartForm userId={user?.id ?? null} />;
}
