"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Device = "idle" | "asking" | "ready" | "blocked" | "missing" | "unsupported";

const CAM_D = "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z";
const MIC_D = "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z";

function sub(d: Device, ready: string) {
  if (d === "ready") return ready;
  if (d === "asking") return "Waiting for your browser to ask…";
  if (d === "blocked") return "Blocked · Allow it from the address bar";
  if (d === "missing") return "Not found · Plug one in and check again";
  if (d === "unsupported") return "This browser can't use it · Try Chrome or Edge";
  return "Not checked yet · Nothing is recorded";
}

/* The Stitch 08 pre-call card (LIGHTS. CAMERA. HIRED?) as the interview lobby. */
export function PreCallCheck({ jobId, round1Done, round2Done }: { jobId: string; round1Done: boolean; round2Done: boolean }) {
  const [round, setRound] = useState<1 | 2>(round1Done && !round2Done ? 2 : 1);
  const [cam, setCam] = useState<Device>("idle");
  const [mic, setMic] = useState<Device>("idle");
  const [online, setOnline] = useState(true);
  const streamRef = useRef<MediaStream | null>(null);

  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function check(kind: "cam" | "mic") {
    const set = kind === "cam" ? setCam : setMic;
    if (!navigator.mediaDevices?.getUserMedia) return set("unsupported");
    set("asking");
    try {
      const s = await navigator.mediaDevices.getUserMedia(kind === "cam" ? { video: true } : { audio: true });
      s.getTracks().forEach((t) => t.stop());
      set("ready");
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      set(name === "NotFoundError" || name === "OverconstrainedError" ? "missing" : "blocked");
    }
  }

  const rows = [
    { key: "cam" as const, name: "Camera", state: cam, ok: "Camera works", d: CAM_D },
    { key: "mic" as const, name: "Microphone", state: mic, ok: "Mic works", d: MIC_D },
  ];

  return (
    <div className="w-full flex items-center justify-center py-space-lg">
      <section aria-labelledby="tech-title" className="w-full max-w-lg bg-ink-card border-2 border-ink-border rounded-2xl shadow-2xl p-8 relative overflow-hidden text-paper-fg font-sora">
        <div aria-hidden className="absolute -top-24 -right-24 w-48 h-48 bg-lime/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span aria-hidden className="w-2 h-2 rounded-full bg-lime"></span>
            <span className="font-sora text-xs font-semibold tracking-caps text-lime-fg uppercase">PRE-CALL TECH CHECK</span>
          </div>
        </div>

        <h1 id="tech-title" className="font-anton text-4xl tracking-wide uppercase text-paper-fg mb-2">
          LIGHTS. CAMERA. <span className="text-lime-fg">HIRED?</span>
        </h1>
        <p className="text-xs text-paper-fg/70 mb-6">Let&rsquo;s make sure Naisha can hear your metrics loud and clear before the cameras roll.</p>

        {/* Round Tabs */}
        <div role="radiogroup" aria-label="Round" className="flex bg-ink p-1 rounded-xl border border-ink-border mb-6">
          {([1, 2] as const).map((r) => {
            const done = r === 1 ? round1Done : round2Done;
            return (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={round === r}
                onClick={() => setRound(r)}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold font-sora transition ${round === r ? "bg-lime text-ink-fg shadow-sm" : "text-paper-fg/60 hover:text-paper-fg"}`}
              >
                {r === 1 ? "Round 1: Role" : "Round 2: HR"}
                {done && <span className="font-normal"> · Done</span>}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 mb-6" aria-live="polite">
          {rows.map((row) => {
            const ok = row.state === "ready";
            const bad = row.state === "blocked" || row.state === "missing" || row.state === "unsupported";
            return (
              <div key={row.key} className="flex items-center justify-between p-3 rounded-xl bg-ink/70 border border-ink-border">
                <div className="flex items-center space-x-3">
                  <div aria-hidden className="w-8 h-8 rounded-lg bg-ink-border flex items-center justify-center text-paper-fg/80">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={row.d} />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-paper-fg">{row.name}</div>
                    <div className={`text-xs ${bad ? "text-pink-fg" : "text-paper-fg/60"}`}>{sub(row.state, row.ok)}</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={row.state === "asking"}
                  onClick={() => check(row.key)}
                  className={`flex items-center space-x-2 text-xs font-medium font-sora ${ok ? "text-lime-fg" : bad ? "text-pink-fg hover:text-lime-fg" : "text-paper-fg/70 hover:text-lime-fg"}`}
                >
                  <span>{ok ? "Ready" : row.state === "asking" ? "Checking…" : bad ? "Check again" : `Check ${row.key === "cam" ? "camera" : "mic"}`}</span>
                  <span aria-hidden className={`w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${ok ? "bg-lime/20 text-lime-fg" : bad ? "bg-pink/20 text-pink-fg" : "bg-ink-border text-paper-fg/50"}`}>
                    {ok ? "✓" : bad ? "!" : "?"}
                  </span>
                </button>
              </div>
            );
          })}

          <div className="flex items-center justify-between p-3 rounded-xl bg-ink/70 border border-ink-border">
            <div className="flex items-center space-x-3">
              <div aria-hidden className="w-8 h-8 rounded-lg bg-ink-border flex items-center justify-center text-paper-fg/80">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
              </div>
              <div>
                <div className="text-xs font-medium text-paper-fg">Connection Health</div>
                <div className="text-xs text-paper-fg/60">{online ? "You're online" : "You're offline · Check your connection"}</div>
              </div>
            </div>
            <div className={`flex items-center space-x-2 text-xs font-medium font-sora ${online ? "text-lime-fg" : "text-pink-fg"}`}>
              <span>{online ? "Network good" : "Offline"}</span>
              <span aria-hidden className={`w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${online ? "bg-lime/20 text-lime-fg" : "bg-pink/20 text-pink-fg"}`}>
                {online ? "✓" : "!"}
              </span>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-ink border border-ink-border text-xs text-paper-fg/60 mb-6 flex items-start space-x-3">
          <svg aria-hidden="true" className="w-4 h-4 text-sky-fg mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="leading-relaxed">Slow internet? Naisha switches to voice-only automatically.</span>
        </div>

        <Link
          href={`/app/jobs/${jobId}/room?round=${round}`}
          onClick={stop}
          className="w-full py-4 bg-lime hover:bg-lime/90 active:scale-[0.99] text-ink-fg font-sora font-bold text-sm rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
        >
          <span>Enter the room</span>
          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>

        <div className="text-center mt-3 text-xs text-paper-fg/60">Takes you straight into the live simulation room.</div>
      </section>
    </div>
  );
}
