"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import NaishaFeed from "@/components/app/NaishaFeed";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { LIMIT_SEC, PLANS } from "@/lib/interview";

type Mic = "idle" | "asking" | "ready" | "blocked" | "missing" | "unsupported";
type Round = 1 | 2;

const ROUNDS: Record<Round, { name: string }> = {
  1: { name: "Round 1: Role" },
  2: { name: "Round 2: HR" },
};

function micText(m: Mic) {
  if (m === "ready") return "Mic works. Say something and watch the bar move.";
  if (m === "asking") return "Waiting for your browser to ask…";
  if (m === "blocked") return "Blocked. Allow the mic from the address bar, then check again.";
  if (m === "missing") return "No mic found. Plug one in and check again.";
  if (m === "unsupported") return "This browser can't use a mic. Try Chrome or Edge, or type your answers.";
  return "Not checked yet";
}

/**
 * The one join screen before a mock round (FaceTime-style): Naisha's tile on the left,
 * a ready-to-join panel on the right with the round picker, a real mic check and Join.
 * Voice only: it asks for the microphone, never the camera.
 */
export function JoinCall({ jobId, initialRound, round1Done, round2Done }: { jobId: string; initialRound: Round; round1Done: boolean; round2Done: boolean }) {
  const [round, setRound] = useState<Round>(initialRound);
  const [mic, setMic] = useState<Mic>("idle");
  const [online, setOnline] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  function stopMic() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioRef.current?.close().catch(() => {});
    audioRef.current = null;
  }

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      stopMic();
    };
  }, []);

  async function checkMic() {
    if (!navigator.mediaDevices?.getUserMedia) return setMic("unsupported");
    stopMic();
    setMic("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      setMic(name === "NotFoundError" || name === "OverconstrainedError" ? "missing" : "blocked");
      return;
    }
    streamRef.current = stream;
    setMic("ready");
    // A real level bar: the loudness of your mic right now, nothing simulated.
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audioRef.current = ctx;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      const level = Math.min(1, Math.sqrt(sum / data.length) * 4);
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.02, level)})`;
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
  }

  function onRadioKey(e: React.KeyboardEvent, r: Round) {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const next: Round = r === 1 ? 2 : 1;
    setRound(next);
    radios.current[next - 1]?.focus();
  }

  const bad = mic === "blocked" || mic === "missing" || mic === "unsupported";
  const href = `/app/jobs/${jobId}/room?round=${round}`;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      {/* Naisha's tile, with your mic and connection under it */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-panel border border-line bg-ink">
          <NaishaFeed speaking={false} />
          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-ink/85 px-3 py-1.5 text-sm font-medium text-white-fg">
            <span aria-hidden className="size-2 rounded-full bg-good" />
            Naisha · AI interviewer
          </div>
        </div>
        <Card as="ul" aria-label="Before you join" aria-live="polite" className="grid gap-5 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <li className="flex flex-wrap items-center gap-3">
            <Icon name="mic" className={cn("icon-md shrink-0", mic === "ready" ? "text-good-fg" : bad ? "text-danger" : "text-muted")} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-fg-strong">Microphone</p>
              <p className={cn("text-sm", bad ? "text-danger" : "text-muted")}>{micText(mic)}</p>
            </div>
            {mic !== "ready" && (
              <Button variant="secondary" size="sm" loading={mic === "asking"} onClick={checkMic} className="shrink-0">
                {bad ? "Check again" : "Check mic"}
              </Button>
            )}
            {mic === "ready" && (
              <div aria-hidden className="h-2 w-full overflow-hidden rounded-full bg-card-3">
                <div ref={barRef} className="h-full w-full origin-left rounded-full bg-good" style={{ transform: "scaleX(0.02)" }} />
              </div>
            )}
          </li>
          <li className="flex items-center gap-3">
            <Icon name={online ? "wifi" : "wifi_off"} className={cn("icon-md shrink-0", online ? "text-good-fg" : "text-danger")} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-fg-strong">Connection</p>
              <p className={cn("text-sm", online ? "text-muted" : "text-danger")}>{online ? "You're online" : "You're offline. Reconnect to join."}</p>
            </div>
          </li>
        </Card>
      </div>

      {/* Ready to join */}
      <Card as="section" aria-labelledby="join-title" pad="lg" className="flex flex-col gap-6">
        <div>
          <h2 id="join-title" className="text-h3">Ready to join?</h2>
          <p className="mt-1 text-sm text-muted">Pick a round. Naisha asks out loud, you answer out loud or type.</p>
        </div>

        <div role="radiogroup" aria-label="Round" className="flex flex-col gap-2">
          {([1, 2] as const).map((r) => {
            const on = round === r;
            const done = r === 1 ? round1Done : round2Done;
            return (
              <button
                key={r}
                ref={(el) => {
                  radios.current[r - 1] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setRound(r)}
                onKeyDown={(e) => onRadioKey(e, r)}
                className={cn(
                  "press flex w-full items-start gap-3 rounded-field border p-3 text-left transition-colors",
                  on ? "border-action bg-card-2" : "border-line hover:bg-card-2",
                )}
              >
                <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2", on ? "border-action" : "border-line")}>
                  {on && <span className="size-2.5 rounded-full bg-action" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 font-semibold text-fg-strong">
                    {ROUNDS[r].name}
                    {done && <span className="text-xs font-semibold text-good-fg">Done</span>}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {PLANS[r].length} parts · up to {LIMIT_SEC[r] / 60} min
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          {online ? (
            <Link href={href} onClick={stopMic} className={buttonClasses("primary", "lg", "w-full")}>
              <span>Join {ROUNDS[round].name.split(":")[0]}</span>
              <Icon name="arrow_forward" className="icon-md" />
            </Link>
          ) : (
            <Button size="lg" disabled className="w-full">
              Join {ROUNDS[round].name.split(":")[0]}
            </Button>
          )}
          <p className="text-center text-sm text-muted">Naisha starts talking as soon as you join. Only the transcript is saved.</p>
        </div>
      </Card>
    </div>
  );
}
