"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { savedLook, usesSavedLook } from "@/lib/look";

/**
 * The server sets the right look on the first page load. Moving between pages in the browser
 * (app → landing page, logout → login) keeps the same <html>, so this keeps the look in step:
 * the saved look inside the app, Filmi everywhere else. Runs before paint, so there is no flash.
 */
export function LookSync() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    const { look, mode } = usesSavedLook(pathname) ? savedLook() : { look: "filmi", mode: "dark" };
    const html = document.documentElement;
    if (html.dataset.look !== look) html.dataset.look = look;
    if (html.dataset.mode !== mode) html.dataset.mode = mode;
  }, [pathname]);
  return null;
}
