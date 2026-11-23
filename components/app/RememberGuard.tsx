"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { clearRemember, shouldForget } from "@/lib/remember";

/** Signs out on a new browser session if the user unticked "Stay logged in". */
export function RememberGuard() {
  const router = useRouter();
  useEffect(() => {
    if (!shouldForget()) return;
    clearRemember();
    void createClient()
      .auth.signOut()
      .then(() => router.refresh());
  }, [router]);
  return null;
}
