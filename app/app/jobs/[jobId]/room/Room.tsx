"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { completeInterview } from "@/app/actions/interviews";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { flashToast, useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

const PLANS = {
  1: [
    { q: "Tell me about yourself, in about a minute.", hint: "Present, past, future: what you do now, one proof point, why this role." },
    { q: "Walk me through a project on your CV you're proudest of. What exactly did you own?", hint: "Start with your part in one sentence. Then the result, with a number." },
    { q: "How would you measure whether a new feature is working?", hint: "Name one main metric, one guardrail metric, and how long you'd wait." },
  ],
  2: [
    { q: "Why do you want to work here?", hint: "One thing about the company, one thing about the role, one thing about you." },
    { q: "Tell me about a time you disagreed with a teammate.", hint: "Situation, what you did, what changed. Keep it calm and specific." },
    { q: "Where do you see yourself in two years?", hint: "Show ambition that fits this role, not a jump away from it." },
  ],
} as const;

type MicState = "off" | "on" | "blocked";

export function Room({ jobId, round, company, role, firstName }: { jobId: string; round: 1 | 2; company: string; role: string; firstName: string }) {
  const router = useRouter();
  const toast = useToast();
  const plan = PLANS[round];
  const limit = round === 1 ? 20 * 60 : 15 * 60;
  const [elapsed, setElapsed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [mic, setMic] = useState<MicState>("off");
  const [cam, setCam] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const caption = idx === 0 ? `Hi ${firstName}, I'm Naisha. Welcome to ${round === 1 ? "Round 1" : "Round 2"} for ${role} at ${company}. ${plan[0].q}` : plan[idx].q;

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-IN";
      u.rate = 1;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    },
    [],
  );

  // Timer
  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // Clean up voice and devices on leave
  useEffect(
    () => () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  async function ensureStream(video: boolean) {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true, video });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = s;
      if (videoRef.current) videoRef.current.srcObject = video ? s : null;
      return s;
    } catch {
      return null;
    }
  }

  async function toggleMic() {
    if (mic === "on") {
      streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = false));
      setMic("off");
      return;
    }
    const existing = streamRef.current?.getAudioTracks();
    if (existing && existing.length) {
      existing.forEach((t) => (t.enabled = true));
      setMic("on");
      return;
    }
    const s = await ensureStream(cam);
    setMic(s ? "on" : "blocked");
    if (!s) toast("Mic is blocked. Allow it from the address bar.", "error");
  }

  async function toggleCam() {
    if (cam) {
      streamRef.current?.getVideoTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setCam(false);
      return;
    }
    const s = await ensureStream(true);
    if (s) {
      setCam(true);
      setMic("on");
    } else toast("Camera is blocked. Allow it from the address bar.", "error");
  }

  function next() {
    setShowHint(false);
    if (idx < plan.length - 1) {
      const n = idx + 1;
      setIdx(n);
      speak(plan[n].q);
    } else {
      setConfirming(true);
    }
  }

  async function endRound() {
    if (saving) return;
    setSaving(true);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const res = await completeInterview(jobId, round, elapsed);
    if (!res.ok) {
      setSaving(false);
      toast(res.message, "error");
      return;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    flashToast(`Round ${round} saved. Here are your reviews.`);
    router.push(`/app/jobs/${jobId}/scorecard`);
    router.refresh();
  }

  const remaining = Math.max(0, limit - elapsed);
  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Logo href={`/app/jobs/${jobId}/interview`} />
          <Chip tone="pink" icon="fiber_manual_record">
            Round {round} · live
          </Chip>
        </div>
        <p className={cn("font-mono text-xl font-bold tabular-nums", remaining < 60 && "text-pink")} aria-label={`Time left ${mm} minutes ${ss} seconds`} role="timer">
          {mm}:{ss}
        </p>
      </header>

      <main className="grid flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="flex flex-col">
          <div className="relative grid flex-1 place-items-center overflow-hidden rounded-card border-2 border-black bg-card p-6" style={{ minHeight: 320 }}>
            <div className="text-center">
              <div
                aria-hidden
                className={cn(
                  "mx-auto grid size-40 place-items-center rounded-full border-4 border-black bg-violet shadow-[var(--shadow-pop)] motion-safe:transition-transform",
                  speaking && "motion-safe:animate-pulse",
                )}
              >
                <span className="font-display text-6xl text-on-accent">N</span>
              </div>
              <p className="mt-4 font-pop text-sm font-bold uppercase">Naisha · AI interviewer</p>
              <p className="text-xs text-muted">{speaking ? "Speaking…" : "Listening"}</p>
            </div>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={cn("absolute right-4 bottom-4 aspect-video w-40 -scale-x-100 rounded-field border-2 border-black object-cover", !cam && "hidden")}
            />
          </div>

          <div className="mt-4 rounded-card border border-line bg-card p-4" aria-live="polite">
            <p className="font-mono text-[10px] font-bold tracking-widest text-muted uppercase">Captions</p>
            <p className="mt-1 text-lg text-fg-strong" data-testid="room-caption">
              {caption}
            </p>
            {showHint && (
              <p className="mt-3 flex items-start gap-2 rounded-field bg-gold/15 p-3 text-sm">
                <Icon name="lightbulb" className="text-gold" /> {plan[idx].hint}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <Button variant={mic === "on" ? "lime" : "dark"} icon={mic === "on" ? "mic" : "mic_off"} onClick={toggleMic} aria-pressed={mic === "on"}>
              {mic === "on" ? "Mic on" : "Mic off"}
            </Button>
            <Button variant={cam ? "lime" : "dark"} icon={cam ? "videocam" : "videocam_off"} onClick={toggleCam} aria-pressed={cam}>
              {cam ? "Camera on" : "Camera off"}
            </Button>
            <Button variant="dark" icon="replay" onClick={() => speak(caption)}>
              Repeat
            </Button>
            <Button variant="dark" icon="lightbulb" onClick={() => setShowHint((h) => !h)} aria-pressed={showHint}>
              Hint
            </Button>
            <Button variant="sky" iconRight="arrow_forward" onClick={next}>
              {idx < plan.length - 1 ? "Next question" : "Finish"}
            </Button>
            <Button variant="danger" icon="call_end" onClick={() => setConfirming(true)}>
              End round
            </Button>
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            Preview room: Naisha reads sample questions aloud. Listening to your answers and live scoring arrive in a later update.
          </p>
        </section>

        <aside aria-labelledby="plan" className="h-fit rounded-card border border-line bg-card p-5">
          <h2 id="plan" className="font-pop text-sm font-bold uppercase">
            Tonight&apos;s plan
          </h2>
          <ol className="mt-3 space-y-3">
            {plan.map((p, i) => (
              <li key={p.q} className={cn("flex gap-3 text-sm", i === idx ? "text-fg-strong" : "text-muted")}>
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold", i < idx ? "border-lime bg-lime text-on-accent" : i === idx ? "border-lime" : "border-line")}>
                  {i < idx ? <Icon name="check" className="text-[14px]" /> : i + 1}
                </span>
                {p.q}
              </li>
            ))}
          </ol>
          {idx === 0 && elapsed < 2 && (
            <Button variant="violet" icon="play_arrow" className="mt-5 w-full" onClick={() => speak(caption)}>
              Hear Naisha
            </Button>
          )}
        </aside>
      </main>

      {confirming && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="end-title" onKeyDown={(e) => e.key === "Escape" && !saving && setConfirming(false)}>
          <div className="w-full max-w-md rounded-card border-2 border-black bg-paper p-6 text-on-paper">
            <h2 id="end-title" className="font-display text-3xl uppercase">
              End Round {round}?
            </h2>
            <p className="mt-2 text-sm">We&apos;ll save this round and open your scorecard.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button variant="ghost" className="text-on-paper" onClick={() => setConfirming(false)} disabled={saving}>
                Keep going
              </Button>
              <Button autoFocus variant="danger" onClick={endRound} loading={saving}>
                End & see scorecard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
