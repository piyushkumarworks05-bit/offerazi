"use client";

import type { ReactNode } from "react";
import { useToast } from "@/components/ui/Toast";

/** A Stitch copy button: keeps the design's own classes and copies `text` to the clipboard. */
export function StitchCopy({ text, className, label, title, children }: { text: string; className: string; label?: string; title?: string; children: ReactNode }) {
  const toast = useToast();
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied.", "success");
    } catch {
      toast("Couldn't copy. Select the text and copy it yourself.", "error");
    }
  }
  return (
    <button type="button" onClick={copy} className={className} title={title} aria-label={label}>
      {children}
    </button>
  );
}
