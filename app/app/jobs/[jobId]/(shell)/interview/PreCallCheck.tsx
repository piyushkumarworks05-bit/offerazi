"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type DeviceState = "idle" | "asking" | "ready" | "blocked" | "missing" | "unsupported";

const ROUNDS = {
  1: { name: "Round 1: Technical", mins: 20, about: "Role and CV questions. Naisha digs into what you actually owned." },
  2: { name: "Round 2: HR", mins: 15, about: "Motivation, culture fit and the classic behavioural questions." },
} as const;

export function PreCallCheck({ jobId, round1Done, round2Done }: { jobId: string; round1Done: boolean; round2Done: boolean }) {
  const [round, setRound] = useState<1 | 2>(round1Done && !round2Done ? 2 : 1);
  const [state, setState] = useState<DeviceState>("idle");
  const [level, setLevel] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  function stop() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void ctxRef.current?.close().catch(() => undefined);
    ctxRef.current = null;
  }

  useEffect(() => stop, []);

  async function check() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState("unsupported");
      return;
    }
    setState("asking");
    try {
      stop();
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      const AC = window.AudioContext;
      const ctx = new AC();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
        setLevel(Math.min(1, peak / 64));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
      setState("ready");
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      setState(name === "NotFoundError" || name === "OverconstrainedError" ? "missing" : "blocked");
    }
  }

  const r = ROUNDS[round];

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <section aria-labelledby="devices" className="rounded-card border border-line bg-card p-5">
        <h2 id="devices" className="font-pop text-sm font-bold uppercase">
          Camera & mic check
        </h2>
        <div className="relative mt-4 aspect-video overflow-hidden rounded-field border-2 border-black bg-black">
          <video ref={videoRef} autoPlay muted playsInline className={cn("size-full -scale-x-100 object-cover", state !== "ready" && "hidden")} />
          {state !== "ready" && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">
              <div>
                <Icon name="videocam_off" className="text-4xl" />
                <p className="mt-2">Camera preview appears here.</p>
              </div>
            </div>
          )}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Icon name="mic" className={state === "ready" ? "text-lime" : "text-muted"} />
          <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-black bg-card-3" role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}>
            <div className="h-full bg-lime" style={{ width: `${Math.round(level * 100)}%` }} />
          </div>
        </div>
        <div className="mt-4" aria-live="polite">
          {state === "idle" && <p className="text-sm text-muted">Allow your camera and mic so Naisha can hear you. Nothing is recorded in this check.</p>}
          {state === "asking" && <p className="text-sm text-muted">Waiting for your browser to ask for permission…</p>}
          {state === "ready" && (
            <p className="flex items-center gap-2 text-sm text-lime">
              <Icon name="check_circle" fill /> All set. Say something and watch the bar move.
            </p>
          )}
          {state === "blocked" && (
            <p className="text-sm text-pink">
              Your browser blocked the camera or mic. Click the camera icon in the address bar, choose “Allow”, then press “Check again”.
            </p>
          )}
          {state === "missing" && <p className="text-sm text-pink">We couldn&apos;t find a camera or microphone. Plug one in, then press “Check again”.</p>}
          {state === "unsupported" && <p className="text-sm text-pink">This browser can&apos;t use the camera here. Try the latest Chrome or Edge.</p>}
        </div>
        <Button className="mt-4" variant={state === "ready" ? "ghost" : "sky"} icon="settings_voice" onClick={check} loading={state === "asking"}>
          {state === "idle" ? "Check camera & mic" : "Check again"}
        </Button>
      </section>

      <section aria-labelledby="round" className="flex flex-col rounded-card border-2 border-black bg-paper p-5 text-on-paper">
        <h2 id="round" className="font-pop text-sm font-bold uppercase">
          Pick your round
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Round">
          {([1, 2] as const).map((n) => {
            const done = n === 1 ? round1Done : round2Done;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={round === n}
                onClick={() => setRound(n)}
                className={cn(
                  "rounded-field border-2 px-3 py-2 text-left text-sm font-bold",
                  round === n ? "border-black bg-lime text-on-accent" : "border-paper-line bg-paper-2 hover:border-black",
                )}
              >
                Round {n}
                {done && <span className="block text-[11px] font-normal">Done · retake</span>}
              </button>
            );
          })}
        </div>
        <p className="mt-5 font-display text-3xl uppercase">{r.name}</p>
        <p className="mt-1 text-sm">{r.about}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip tone="paper" icon="timer">
            {r.mins} min
          </Chip>
          <Chip tone="paper" icon="record_voice_over">
            Voice
          </Chip>
        </div>
        <div className="mt-auto pt-6">
          <ButtonLink
            href={`/app/jobs/${jobId}/room?round=${round}`}
            variant="lime"
            size="lg"
            iconRight="arrow_forward"
            className="w-full"
            onClick={stop}
          >
            Enter the room
          </ButtonLink>
          <p className="mt-2 text-center text-xs text-on-paper-muted">The room asks for your mic again when it opens.</p>
        </div>
      </section>
    </div>
  );
}
