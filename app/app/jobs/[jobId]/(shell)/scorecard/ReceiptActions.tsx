"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Receipt, type ReceiptLine } from "@/components/ui/Receipt";
import { useToast } from "@/components/ui/Toast";

export function ReceiptActions({
  title,
  lines,
  overall,
  archetype,
}: {
  title: string;
  lines: ReceiptLine[];
  overall: number;
  archetype: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const [busy, setBusy] = useState<"png" | "share" | null>(null);

  async function download() {
    if (!ref.current) return;
    setBusy("png");
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(ref.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = "offerazi-receipt.png";
      a.click();
      toast("Receipt saved.", "success");
    } catch {
      toast("Couldn't make the image. Try again.", "error");
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    setBusy("share");
    const text = `My Offerazi mock round: ${overall.toFixed(1)}/10. ${archetype}.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "My Offerazi receipt", text });
      } else {
        await navigator.clipboard.writeText(text);
        toast("Copied your result to the clipboard.", "success");
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) toast("Couldn't share. Try Download instead.", "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <Receipt ref={ref} title={title} lines={lines} overall={overall} archetype={archetype} />
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button variant="paper" icon="download" onClick={download} loading={busy === "png"} disabled={busy !== null}>
          Download PNG
        </Button>
        <Button variant="ghost" icon="share" onClick={share} loading={busy === "share"} disabled={busy !== null}>
          Share
        </Button>
      </div>
    </div>
  );
}
