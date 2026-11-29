"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { drillThis, retryScore } from "@/app/actions/interviews";
import { useToast } from "@/components/ui/Toast";
import type { ReceiptLine } from "@/components/ui/Receipt";

type ReceiptData = { round: string; lines: ReceiptLine[]; overall: number; verdict: string; archetype: string; code: string; company: string };

function fontOf(selector: string, fallback: string) {
  const el = document.querySelector(selector);
  return el ? getComputedStyle(el).fontFamily : fallback;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxWidth && line) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** Draws the receipt onto a canvas (no screenshot library) and returns it as a PNG blob. */
async function drawReceipt(d: ReceiptData): Promise<Blob | null> {
  await document.fonts?.ready;
  const display = fontOf("[data-testid=receipt] h2", "Impact, sans-serif");
  const mono = fontOf("[data-testid=receipt] dl", "monospace");
  const body = fontOf("[data-testid=receipt] p", "sans-serif");
  const W = 600;
  const scale = 2;
  const pad = 40;
  const rowH = 34;
  const H = 300 + d.lines.length * rowH + 330;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(scale, scale);

  // Background and paper ticket
  ctx.fillStyle = "#0F1210";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#F4EBDD";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(16, 16, W - 32, H - 32, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0F1210";
  for (const x of [16, W - 16]) {
    ctx.beginPath();
    ctx.arc(x, H / 2, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  let y = pad + 24;
  ctx.fillStyle = "#0F1210";
  ctx.roundRect(pad, y, 110, 28, 4);
  ctx.fill();
  ctx.fillStyle = "#FFB627";
  ctx.font = `20px ${display}`;
  ctx.textBaseline = "middle";
  ctx.fillText("ADMIT ONE", pad + 12, y + 15);
  ctx.fillStyle = "rgba(15,18,16,0.75)";
  ctx.font = `bold 14px ${mono}`;
  ctx.textAlign = "right";
  ctx.fillText(d.round.toUpperCase(), W - pad, y + 15);
  ctx.textAlign = "left";

  y += 90;
  ctx.fillStyle = "#0F1210";
  ctx.font = `60px ${display}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("BOX-OFFICE REPORT", pad, y);

  y += 40;
  ctx.font = `bold 15px ${mono}`;
  for (const l of d.lines) {
    ctx.fillStyle = "rgba(15,18,16,0.7)";
    ctx.fillText(l.label.toUpperCase(), pad, y);
    ctx.fillStyle = "#0F1210";
    ctx.textAlign = "right";
    const v = l.value.length > 34 ? `${l.value.slice(0, 33)}…` : l.value;
    ctx.fillText(v, W - pad, y);
    ctx.textAlign = "left";
    ctx.strokeStyle = "rgba(15,18,16,0.15)";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(pad, y + 12);
    ctx.lineTo(W - pad, y + 12);
    ctx.stroke();
    ctx.setLineDash([]);
    y += rowH;
  }

  y += 30;
  ctx.fillStyle = "rgba(15,18,16,0.7)";
  ctx.font = `bold 14px ${body}`;
  ctx.fillText("OVERALL", pad, y);
  y += 84;
  ctx.fillStyle = "#0F1210";
  ctx.font = `96px ${display}`;
  const score = d.overall.toFixed(1);
  ctx.fillText(score, pad, y);
  const sw = ctx.measureText(score).width;
  ctx.font = `bold 22px ${mono}`;
  ctx.fillStyle = "rgba(15,18,16,0.6)";
  ctx.fillText("/10", pad + sw + 6, y);

  // Stamp
  const stampColour = d.verdict === "HIT" ? "#C6FF3D" : d.verdict === "FLOP" ? "#FF3E7F" : "#FFB627";
  ctx.save();
  ctx.translate(W - pad - 100, y - 40);
  ctx.rotate(-0.2);
  ctx.font = `36px ${display}`;
  const tw = ctx.measureText(d.verdict).width;
  ctx.strokeStyle = stampColour;
  ctx.lineWidth = 6;
  ctx.strokeRect(-tw / 2 - 14, -28, tw + 28, 56);
  ctx.fillStyle = d.verdict === "FLOP" ? stampColour : "#0F1210";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(d.verdict, 0, 2);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Archetype box
  y += 30;
  ctx.font = `16px ${body}`;
  const archLines = wrap(ctx, d.archetype, W - pad * 2 - 32).slice(0, 2);
  const boxH = 50 + archLines.length * 22;
  ctx.fillStyle = "#0F1210";
  ctx.beginPath();
  ctx.roundRect(pad, y, W - pad * 2, boxH, 12);
  ctx.fill();
  ctx.fillStyle = "#C6FF3D";
  ctx.font = `18px ${display}`;
  ctx.fillText("ARCHETYPE", pad + 16, y + 28);
  ctx.fillStyle = "#F4EBDD";
  ctx.font = `16px ${body}`;
  archLines.forEach((l, i) => ctx.fillText(l, pad + 16, y + 54 + i * 22));

  // Barcode
  y += boxH + 30;
  ctx.fillStyle = "#0F1210";
  let x = pad;
  for (let i = 0; i < 34; i++) {
    const w = [2, 1, 4, 2, 3, 1, 5][i % 7];
    ctx.fillRect(x, y, w, 36);
    x += w + 3;
  }
  ctx.font = `bold 14px ${mono}`;
  ctx.textAlign = "right";
  ctx.fillText(d.code, W - pad, y + 24);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const BTN =
  "flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full font-title-md text-xs font-bold border-2 border-ink-edge shadow-[2px_2px_0px_var(--c-shadow)] active:scale-[0.98] transition-all disabled:opacity-60";

/** "Download" saves a PNG of the receipt; "Share" uses the phone's share sheet, else downloads. */
export function ReceiptActions({ data }: { data: ReceiptData }) {
  const toast = useToast();
  const [busy, setBusy] = useState<"download" | "share" | null>(null);
  const fileName = `offerazi-${data.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${data.round.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;

  async function run(kind: "download" | "share") {
    if (busy) return;
    setBusy(kind);
    try {
      const blob = await drawReceipt(data);
      if (!blob) throw new Error("no canvas");
      if (kind === "share") {
        const file = new File([blob], fileName, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: "My Offerazi box-office report", text: `${data.round}: ${data.overall.toFixed(1)}/10, ${data.verdict}` });
            return;
          } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return;
          }
        }
        save(blob, fileName);
        toast("Sharing isn't available here, so we saved the image instead.", "info");
        return;
      }
      save(blob, fileName);
      toast("Receipt saved.", "success");
    } catch {
      toast("Couldn't make the image. Try again.", "error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex items-center gap-3 w-full max-w-sm mx-auto">
      <button type="button" onClick={() => run("download")} disabled={busy !== null} className={`${BTN} bg-lime text-ink-fg hover:bg-primary-fixed-dim`}>
        <span aria-hidden className="material-symbols-outlined icon-sm font-bold">download</span>
        <span>{busy === "download" ? "Saving…" : "Download"}</span>
      </button>
      <button type="button" onClick={() => run("share")} disabled={busy !== null} className={`${BTN} bg-paper text-ink-fg hover:bg-white`}>
        <span aria-hidden className="material-symbols-outlined icon-sm font-bold">share</span>
        <span>{busy === "share" ? "Opening…" : "Share"}</span>
      </button>
    </div>
  );
}

/** "Drill this": adds the fix's practice questions to the bank, then opens the first one. */
export function DrillButton({ jobId, interviewId, index, drilled }: { jobId: string; interviewId: string; index: number; drilled: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function go() {
    if (busy) return;
    setBusy(true);
    const res = await drillThis(jobId, interviewId, index);
    if (!res.ok) {
      setBusy(false);
      toast(res.message, "error");
      return;
    }
    if (!drilled) toast("Added to your question bank.", "success");
    router.push(`/app/jobs/${jobId}/questions?q=${res.questionId}`);
  }
  return (
    <button
      type="button"
      onClick={go}
      disabled={busy}
      className="shrink-0 inline-flex items-center gap-2 bg-ink text-lime-fg font-title-md text-xs font-bold px-4 py-2 rounded-full shadow-[2px_2px_0px_var(--c-shadow)] hover:bg-surface-container active:scale-95 transition-all self-end sm:self-center disabled:opacity-60"
    >
      <span>{busy ? "Adding…" : drilled ? "Practise again" : "Drill this"}</span>
      <span aria-hidden className="material-symbols-outlined icon-sm font-bold">arrow_forward</span>
    </button>
  );
}

/** Shown when the round saved but Naisha's review didn't come back. */
export function RetryScore({ jobId, interviewId }: { jobId: string; interviewId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await retryScore(jobId, interviewId);
    if (!res.ok) {
      setBusy(false);
      setError(res.message);
      return;
    }
    router.refresh();
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 px-6 h-control-md bg-lime text-ink-fg font-title-md text-sm rounded-full shadow-[3px_3px_0px_var(--c-shadow)] hover:bg-primary-fixed-dim hover:-translate-y-0.5 transition-all active:scale-[0.98] border-2 border-ink-edge font-bold disabled:opacity-60"
      >
        <span aria-hidden className="material-symbols-outlined icon-sm font-bold">refresh</span>
        <span>{busy ? "Scoring 7 dimensions… this can take a minute" : "Try again"}</span>
      </button>
      <p role="status" aria-live="polite" className="text-xs text-pink-fg m-0 min-h-4">
        {error}
      </p>
    </div>
  );
}
