"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { endInterview, startInterview, takeTurn } from "@/app/actions/interviews";
import { flashToast, useToast } from "@/components/ui/Toast";
import { LIMIT_SEC, LONG_PAUSE_SEC, PLANS, deliveryStats, mmss, paceLabel, type Turn } from "@/lib/interview";

type Device = "unknown" | "on" | "off" | "blocked";
/** waiting = before "Enter the room"; speaking = Naisha talking; listening = your turn; thinking = Naisha deciding; done = round over. */
type Phase = "waiting" | "speaking" | "listening" | "thinking" | "done";

/* Minimal Web Speech API types (not in the TS DOM lib). */
type RecResult = { isFinal: boolean; 0: { transcript: string } };
type RecEvent = { resultIndex: number; results: ArrayLike<RecResult> };
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecCtor = new () => Rec;
function recognitionCtor(): RecCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Seconds of silence after you've spoken that end your answer. */
const SILENCE_END_SEC = 6;

/* Exact port of Stitch 08-mock-interview. Naisha asks out loud, you answer by voice (or typing), she follows up. */
export function Room({ jobId, round, company, role, firstName }: { jobId: string; round: 1 | 2; company: string; role: string; firstName: string }) {
  const router = useRouter();
  const toast = useToast();
  const plan = PLANS[round];
  const limit = LIMIT_SEC[round];
  const roundName = round === 1 ? "Round 1" : "Round 2";
  const opener = `Hi ${firstName}, I'm Naisha. Welcome to ${roundName} for ${role} at ${company}. ${plan[0].q}`;

  const [elapsed, setElapsed] = useState(0);
  const [phase, setPhase] = useState<Phase>("waiting");
  const [caption, setCaption] = useState(opener);
  const [stage, setStage] = useState(0);
  const [transcript, setTranscript] = useState<Turn[]>([]);
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [live, setLive] = useState("");
  const [typed, setTyped] = useState("");
  const [hintsLeft, setHintsLeft] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const [mic, setMic] = useState<Device>("unknown");
  const [cam, setCam] = useState<Device>("unknown");
  const [online, setOnline] = useState(true);
  const [planOpen, setPlanOpen] = useState(true);
  const [techOpen, setTechOpen] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingStep, setSavingStep] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const techBtnRef = useRef<HTMLButtonElement>(null);
  const endBtnRef = useRef<HTMLButtonElement>(null);
  const typedRef = useRef<HTMLTextAreaElement>(null);
  const idRef = useRef<string | null>(null);
  const startingRef = useRef(false);
  const t0Ref = useRef<number | null>(null);
  const transcriptRef = useRef<Turn[]>([]);
  const stageRef = useRef(0);
  const modeRef = useRef<"voice" | "text">("voice");
  const phaseRef = useRef<Phase>("waiting");
  const recRef = useRef<Rec | null>(null);
  const answerRef = useRef({ finals: "", interim: "", startedAt: 0, lastHeard: 0, pauses: [] as number[], heard: false });
  const silenceRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishAnswerRef = useRef<() => void>(() => {});

  const initials = firstName.slice(0, 2).toUpperCase();

  /* ───── small helpers (refs keep async callbacks in sync with state) ───── */

  const now = () => (t0Ref.current === null ? 0 : (performance.now() - t0Ref.current) / 1000);
  const setPhaseBoth = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };
  const setModeBoth = (m: "voice" | "text") => {
    modeRef.current = m;
    setMode(m);
  };
  const pushTurn = (t: Turn) => {
    transcriptRef.current = [...transcriptRef.current, t];
    setTranscript(transcriptRef.current);
  };
  const focusTyped = () => setTimeout(() => typedRef.current?.focus(), 50);

  /* ───── listening (Web Speech API) ───── */

  const stopRecognition = useCallback(() => {
    if (silenceRef.current) clearInterval(silenceRef.current);
    silenceRef.current = null;
    const rec = recRef.current;
    recRef.current = null;
    if (!rec) return;
    rec.onend = null;
    rec.onresult = null;
    rec.onerror = null;
    try {
      rec.abort();
    } catch {
      /* already stopped */
    }
  }, []);

  const startRecognition = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setModeBoth("text");
      focusTyped();
      return;
    }
    stopRecognition();
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const a = answerRef.current;
      const t = now();
      if (a.heard && t - a.lastHeard > LONG_PAUSE_SEC) a.pauses.push(Math.round((t - a.lastHeard) * 10) / 10);
      a.lastHeard = t;
      a.heard = true;
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) a.finals = `${a.finals} ${r[0].transcript}`.trim();
        else interim += r[0].transcript;
      }
      a.interim = interim.trim();
      setLive(`${a.finals} ${a.interim}`.trim());
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      stopRecognition();
      setModeBoth("text");
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setMic("blocked");
      const a = answerRef.current;
      setTyped(`${a.finals} ${a.interim}`.trim());
      toast("Voice isn't working here, so you can type your answers instead.", "info");
      focusTyped();
    };
    // Chrome stops listening on its own after a while: keep going until the answer is done.
    rec.onend = () => {
      if (recRef.current !== rec || phaseRef.current !== "listening") return;
      try {
        rec.start();
      } catch {
        setModeBoth("text");
        focusTyped();
      }
    };
    recRef.current = rec;
    try {
      rec.start();
    } catch {
      setModeBoth("text");
      focusTyped();
      return;
    }
    silenceRef.current = setInterval(() => {
      const a = answerRef.current;
      if (phaseRef.current === "listening" && a.heard && now() - a.lastHeard >= SILENCE_END_SEC) finishAnswerRef.current();
    }, 500);
  }, [stopRecognition, toast]);

  const beginListening = useCallback(() => {
    answerRef.current = { finals: "", interim: "", startedAt: now(), lastHeard: now(), pauses: [], heard: false };
    setLive("");
    setPhaseBoth("listening");
    if (modeRef.current === "voice") startRecognition();
    else focusTyped();
  }, [startRecognition]);

  /* ───── Naisha speaking (speechSynthesis), with a timer in case onend never fires ───── */

  const speak = useCallback((text: string, then?: () => void) => {
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      then?.();
    };
    const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
    const words = text.split(/\s+/).length;
    speakTimerRef.current = setTimeout(done, synth ? words * 420 + 2500 : 600);
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN";
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en"));
    if (voice) u.voice = voice;
    u.onend = done;
    u.onerror = done;
    synth.speak(u);
  }, []);

  const say = useCallback(
    (text: string, nextStage: number, last: boolean) => {
      setCaption(text);
      stageRef.current = nextStage;
      setStage(nextStage);
      setShowHint(false);
      pushTurn({ who: "naisha", text, at: Math.round(now()), stage: nextStage });
      setPhaseBoth("speaking");
      speak(text, () => {
        if (phaseRef.current !== "speaking") return;
        if (last) {
          setPhaseBoth("done");
          setConfirming(true);
        } else beginListening();
      });
    },
    [beginListening, speak],
  );

  /* ───── your answer ───── */

  const submit = useCallback(
    async (text: string, answerMode: "voice" | "text", pauses: number[]) => {
      const id = idRef.current;
      if (!id || phaseRef.current !== "listening") return;
      const clean = text.trim();
      if (!clean) {
        toast(answerMode === "voice" ? "We didn't catch that. Say it again, or tap Type instead." : "Type your answer first.", "info");
        if (answerMode === "text") focusTyped();
        return;
      }
      stopRecognition();
      const t = now();
      const startedAt = answerRef.current.startedAt;
      pushTurn({ who: "you", text: clean.slice(0, 6000), at: Math.round(startedAt), stage: stageRef.current, dur: Math.max(1, Math.round(t - startedAt)), pauses, mode: answerMode });
      setLive("");
      setTyped("");
      setPhaseBoth("thinking");
      const res = await takeTurn(id, transcriptRef.current, t);
      if ((phaseRef.current as Phase) !== "thinking") return; // round ended meanwhile
      if (!res.ok) {
        toast(res.message, "error");
        setPhaseBoth("listening");
        if (modeRef.current === "voice") startRecognition();
        return;
      }
      say(res.say, res.stage, res.done);
    },
    [say, startRecognition, stopRecognition, toast],
  );

  useEffect(() => {
    finishAnswerRef.current = () => {
      const a = answerRef.current;
      void submit(`${a.finals} ${a.interim}`, "voice", a.pauses);
    };
  }, [submit]);

  function doneAnswering() {
    if (mode === "text") void submit(typed, "text", []);
    else finishAnswerRef.current();
  }

  function switchMode() {
    if (mode === "voice") {
      stopRecognition();
      const a = answerRef.current;
      setTyped(`${a.finals} ${a.interim}`.trim());
      setModeBoth("text");
      focusTyped();
    } else {
      setModeBoth("voice");
      if (phaseRef.current === "listening") startRecognition();
    }
  }

  /* ───── starting the round ───── */

  async function enterRoom() {
    setTechOpen(false);
    if (phaseRef.current !== "waiting" || startingRef.current) return;
    startingRef.current = true;
    if (!recognitionCtor()) setModeBoth("text");
    const res = await startInterview(jobId, round);
    if (!res.ok) {
      startingRef.current = false;
      toast(res.message, "error");
      setTechOpen(true);
      return;
    }
    idRef.current = res.id;
    t0Ref.current = performance.now();
    say(opener, 0, false);
  }

  useEffect(() => {
    const t = setInterval(() => {
      if (t0Ref.current !== null) setElapsed(Math.floor((performance.now() - t0Ref.current) / 1000));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // Time's up: stop listening and offer to end the round.
  useEffect(() => {
    if (elapsed < limit || phaseRef.current === "done" || phaseRef.current === "waiting") return;
    stopRecognition();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    phaseRef.current = "done";
    const t = setTimeout(() => {
      setPhase("done");
      setCaption("We're out of time for this round. Thank you! Tap End round to see your scorecard.");
      setConfirming(true);
    }, 0);
    return () => clearTimeout(t);
  }, [elapsed, limit, stopRecognition]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // Warn before leaving mid-round with answers that aren't scored yet.
  const answered = transcript.some((t) => t.who === "you");
  useEffect(() => {
    if (!answered || saving) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [answered, saving]);

  useEffect(
    () => () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      stopRecognition();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [stopRecognition],
  );

  // Esc closes whichever dialog is open (the first tech check needs "Enter the room").
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (techOpen && phaseRef.current !== "waiting") {
        setTechOpen(false);
        techBtnRef.current?.focus();
      } else if (confirming && !saving && phaseRef.current !== "done") {
        setConfirming(false);
        endBtnRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [techOpen, confirming, saving]);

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
      if (modeRef.current === "voice") {
        stopRecognition();
        setModeBoth("text");
        if (phaseRef.current === "listening") {
          toast("Mic off. Type your answer instead.", "info");
          focusTyped();
        }
      }
      return;
    }
    const existing = streamRef.current?.getAudioTracks();
    if (existing && existing.length) {
      existing.forEach((t) => (t.enabled = true));
      setMic("on");
      return;
    }
    const s = await ensureStream(cam === "on");
    setMic(s ? "on" : "blocked");
    if (!s) toast("Mic is blocked. Allow it from the address bar, or type your answers.", "error");
  }

  async function toggleCam() {
    if (cam === "on") {
      streamRef.current?.getVideoTracks().forEach((t) => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setCam("off");
      return;
    }
    const s = await ensureStream(true);
    if (s) {
      setCam("on");
      setMic("on");
    } else {
      setCam("blocked");
      toast("Camera is blocked. Allow it from the address bar.", "error");
    }
  }

  function useHint() {
    if (showHint) return setShowHint(false);
    if (hintsLeft === 0) return toast("No hints left this round.", "info");
    setHintsLeft((h) => h - 1);
    setShowHint(true);
  }

  function repeat() {
    if (phaseRef.current !== "listening") return;
    const wasVoice = modeRef.current === "voice";
    if (wasVoice) stopRecognition();
    setPhaseBoth("speaking");
    speak(caption, () => {
      if (phaseRef.current !== "speaking") return;
      setPhaseBoth("listening");
      if (wasVoice) startRecognition();
      else focusTyped();
    });
  }

  async function endRound() {
    if (saving) return;
    const id = idRef.current;
    stopRecognition();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    phaseRef.current = "done";
    setPhase("done");
    if (!id) {
      router.push(`/app/jobs/${jobId}/interview`);
      return;
    }
    setSaving(true);
    setSavingStep(0);
    const steps = setInterval(() => setSavingStep((n) => Math.min(n + 1, 2)), 4000);
    const res = await endInterview(jobId, id, transcriptRef.current, now());
    clearInterval(steps);
    if (!res.ok) {
      setSaving(false);
      toast(res.message, "error");
      return;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (res.empty) {
      flashToast("No answers yet, so there was nothing to score.");
      router.push(`/app/jobs/${jobId}/interview`);
      return;
    }
    flashToast(res.scored ? `Round ${round} saved. Here are your reviews.` : `Round ${round} saved. Your review needs one more try.`);
    router.push(`/app/jobs/${jobId}/scorecard?round=${round}`);
    router.refresh();
  }

  const shown = Math.min(elapsed, limit);
  const stats = deliveryStats(transcript);
  const deviceLabel = (d: Device, on: string) => (d === "on" ? on : d === "blocked" ? "Blocked" : d === "off" ? "Off" : "Not checked");
  const deviceOk = (d: Device) => d === "on";
  const listening = phase === "listening";
  const statusText =
    phase === "speaking"
      ? "Naisha is speaking…"
      : phase === "thinking"
        ? "Naisha is thinking…"
        : phase === "done"
          ? "Round over"
          : phase === "waiting"
            ? "Naisha is ready"
            : mode === "voice"
              ? "Naisha is listening…"
              : "Your turn · type your answer";
  const savingText = ["Saving your transcript…", "Scoring 7 dimensions…", "Writing your receipt…"][savingStep];

  return (
    <div className="s08 w-full min-h-dvh lg:h-screen flex flex-col bg-ink text-paper antialiased relative">
      {/* TOP ROOM BAR (one line, evenly spaced, calm and focused) */}
      <header className="min-h-16 lg:h-16 border-b border-ink-border bg-ink-deep/90 px-4 py-2 lg:px-6 lg:py-0 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-2 z-30 select-none backdrop-blur-sm">
        {/* Left: Round Tag & Session Details */}
        <div className="flex items-center space-x-4 min-w-0">
          <div className="flex items-center space-x-3 bg-ink-card px-3 py-2 rounded-lg border border-ink-border">
            <span aria-hidden className="w-2.5 h-2.5 rounded-full bg-lime animate-pulse"></span>
            <span className="font-sora font-semibold text-xs tracking-caps uppercase text-paper">{round === 1 ? "ROUND 1 · ROLE INTERVIEW" : "ROUND 2 · HR INTERVIEW"}</span>
          </div>
          <div aria-hidden className="h-4 w-px bg-ink-border"></div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-paper">Naisha</span>
            <span className="hidden sm:inline text-xs text-paper/50">· Hiring Manager (Simulated)</span>
          </div>
        </div>

        {/* Center: Timer & Mode */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2 bg-ink-card/80 border border-ink-border px-4 py-2 rounded-lg">
            <svg aria-hidden="true" className="w-3.5 h-3.5 text-paper/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" strokeWidth="2" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6l4 2" />
            </svg>
            <span role="timer" aria-label={`${mmss(shown)} of ${mmss(limit)}`} className={`font-unbounded text-xs tracking-wider font-semibold ${limit - elapsed < 60 ? "text-pink" : "text-paper"}`}>
              {mmss(shown)} <span className="text-paper/40 font-normal">/ {mmss(limit)}</span>
            </span>
          </div>

          <div className="hidden lg:flex items-center space-x-2 text-xs text-paper/70">
            <span aria-hidden className="w-2 h-2 rounded-full bg-sky"></span>
            <span>Transcript only</span>
            <span className="text-paper/40 text-xs bg-ink-card px-2 py-1 rounded border border-ink-border">Zero Video Recording</span>
          </div>
        </div>

        {/* Right: Controls & End Round */}
        <div className="flex items-center space-x-3">
          <button
            ref={techBtnRef}
            type="button"
            aria-haspopup="dialog"
            aria-label="Tech Check"
            onClick={() => setTechOpen(true)}
            className="px-3 py-2 rounded-lg bg-ink-card border border-ink-border text-xs text-paper/80 hover:text-lime hover:border-lime/40 transition flex items-center space-x-2"
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="hidden sm:inline">Tech Check</span>
          </button>

          <button
            type="button"
            aria-expanded={planOpen}
            aria-controls="planPanel"
            aria-label="Plan"
            onClick={() => setPlanOpen((o) => !o)}
            className="px-3 py-2 rounded-lg bg-ink-card border border-ink-border text-xs text-paper/80 hover:text-paper hover:border-paper/40 transition flex items-center space-x-2"
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5 text-paper/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span className="hidden sm:inline">Plan</span>
          </button>

          <button
            ref={endBtnRef}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setConfirming(true)}
            className="bg-pink text-white font-sora font-semibold text-xs px-4 py-2 rounded-lg hover:bg-pink/90 active:scale-95 transition shadow-sm flex items-center space-x-2"
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
            </svg>
            <span>End round</span>
          </button>
        </div>
      </header>

      {/* MAIN VIEWPORT CONTAINER */}
      <main id="main" className="flex-1 flex flex-col lg:flex-row relative lg:overflow-hidden bg-ink">
        {/* LEFT / CENTER: INTERVIEW STAGE */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-4 lg:gap-0 p-4 lg:p-6 relative">
          {/* TOP STATUS INDICATOR */}
          <div className="flex flex-wrap justify-between items-center gap-2 z-10">
            <div className="inline-flex items-center space-x-2 bg-ink-card/90 border border-ink-border px-4 py-2 rounded-full backdrop-blur-md">
              <span aria-hidden className="w-2 h-2 rounded-full bg-lime animate-ping"></span>
              <span aria-hidden className="w-2 h-2 rounded-full bg-lime -ml-4"></span>
              <span className="text-xs font-medium text-paper tracking-wide" data-testid="room-status">{statusText}</span>
              <span className="text-xs text-paper/40 ml-1">· Answers save as you go</span>
            </div>

            {/* Role Context Badge (Discreet) */}
            <div className="text-xs text-paper/50 bg-ink-card/80 border border-ink-border px-3 py-2 rounded-lg flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 max-w-full">
              <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-gold"></span>
              <span>
                Target: <strong>{company}</strong>
              </span>
              <span aria-hidden className="text-paper/30">/</span>
              <span>{role}</span>
            </div>
          </div>

          {/* CENTRE: 16:9 VIDEO TILE OF NAISHA */}
          <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col items-center justify-center my-2 relative z-10">
            {/* Video Box */}
            <div className="w-full aspect-video rounded-2xl overflow-hidden border border-ink-border bg-ink-card relative shadow-2xl flex items-center justify-center group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3aB2K89OVuYJ-kpBMPK8zsFBDQXdhSahlRfHppC3ruBg74X_bvnpLyPpzUx4ZgTiVZahx1ZpAEjkPZUnYw6azd6t-VO4S8qoz-FH7WzKzA-_rp0KswP0V6g97nyzmialmXmGvmnpYVezXs8KyMFUu2u0wHJ_JwWLWttxXtTUZfgDZbGF3lAwl5kd3z9Q1xOqlNXVvgE0U2yO2kVQuFM1mzwm-MWxXLH6vMlrytQQ"
                alt="Naisha - Hiring Manager"
                className="w-full h-full object-cover"
              />

              {/* Subtle video call status overlays */}
              <div className="absolute top-4 left-4 flex items-center space-x-2 bg-ink/75 backdrop-blur-md px-3 py-1 rounded-md border border-white/10">
                <span aria-hidden className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-xs font-medium tracking-wide text-white">Naisha (VP Product Clone)</span>
              </div>

              <div className="absolute top-4 right-4 flex items-center space-x-2 bg-ink/75 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 text-xs text-white/70">
                <svg aria-hidden="true" className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                </svg>
                <span>HD 1080p</span>
              </div>

              {/* Subtle audio visualizer aura around Naisha's feed */}
              <div aria-hidden className={`absolute inset-0 pointer-events-none rounded-2xl border-2 border-lime/20 ${phase === "speaking" ? "opacity-100" : "opacity-40"}`}></div>
            </div>

            {/* LIVE CAPTIONS UNDER HER (Clear, readable, high contrast) */}
            <div aria-live="polite" className="w-full max-w-3xl mt-4 px-4 sm:px-6 py-4 bg-ink-card/95 border border-ink-border rounded-xl shadow-lg backdrop-blur-md flex items-start space-x-3">
              <div aria-hidden className="mt-0.5 p-1 rounded bg-ink-border text-paper/60">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold tracking-caps text-lime uppercase mb-0.5">Live Closed Captions</div>
                <p className="text-base text-paper font-medium tracking-tight leading-relaxed" data-testid="room-caption">
                  &ldquo;{caption}&rdquo;
                </p>
                {showHint && (
                  <p className="mt-2 text-xs text-gold leading-relaxed">
                    <span className="font-semibold uppercase tracking-caps">Hint: </span>
                    {plan[stage].hint}
                  </p>
                )}
                {listening && mode === "voice" && (
                  <p className="mt-2 text-sm text-paper/60 italic leading-relaxed" data-testid="room-answer-live">
                    <span className="not-italic font-semibold text-sky">You: </span>
                    {live || "Start speaking. Pause for a few seconds or tap Done when you finish."}
                  </p>
                )}
                {mode === "text" && (listening || phase === "thinking") && (
                  <form
                    className="mt-3 flex flex-col gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      doneAnswering();
                    }}
                  >
                    <label htmlFor="typed-answer" className="text-xs font-semibold tracking-caps uppercase text-sky">
                      Your answer
                    </label>
                    <textarea
                      id="typed-answer"
                      ref={typedRef}
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                          e.preventDefault();
                          doneAnswering();
                        }
                      }}
                      disabled={!listening}
                      rows={3}
                      maxLength={6000}
                      placeholder="Type what you'd say out loud…"
                      className="w-full rounded-lg bg-ink border border-ink-border px-3 py-2 text-sm text-paper placeholder:text-paper/30 focus:border-lime focus:outline-none disabled:opacity-60"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-paper/40">Ctrl + Enter to send</span>
                      <button
                        type="submit"
                        disabled={!listening || !typed.trim()}
                        className="px-4 py-2 rounded-lg bg-lime text-ink text-xs font-sora font-semibold hover:bg-lime/90 active:scale-95 transition disabled:opacity-50"
                      >
                        {phase === "thinking" ? "Sending…" : "Send answer"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
              <div className="text-xs text-paper/40 self-center font-mono">
                Q{stage + 1} OF {plan.length}
              </div>
            </div>
          </div>

          {/* BOTTOM CONTROL BAR & SELF-VIEW */}
          <div className="w-full max-w-4xl mx-auto flex flex-wrap lg:flex-nowrap items-end justify-center lg:justify-between gap-4 z-20">
            {/* Contextual Left Info */}
            <div className="w-full lg:w-56 text-xs text-paper/50 flex flex-col justify-end pb-1">
              <div className="flex items-center space-x-2 text-paper/70 mb-0.5">
                <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-sky"></span>
                <span className="font-medium">{mode === "voice" ? "Voice Mode" : "Typing Mode"}</span>
              </div>
              <span>{mode === "voice" ? "Answer out loud · Pause or tap Done to finish" : "Type each answer · Naisha still speaks"}</span>
              <button type="button" onClick={switchMode} disabled={phase === "done"} className="mt-1 self-start text-sky hover:text-paper underline underline-offset-2 transition disabled:opacity-50">
                {mode === "voice" ? "Type instead" : "Speak instead"}
              </button>
            </div>

            {/* CENTRE: ROUND CONTROL BUTTONS WITH LABELS */}
            <div className="flex items-center gap-2 sm:gap-6 bg-ink-card/90 border border-ink-border px-3 sm:px-6 py-3 rounded-2xl max-w-full shadow-xl backdrop-blur-md">
              {/* Mic Control */}
              <div className="flex flex-col items-center">
                <button
                  id="micBtn"
                  type="button"
                  aria-pressed={mic === "on"}
                  aria-label={mic === "on" ? "Mic on" : "Mic off"}
                  onClick={toggleMic}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-ink border border-ink-border hover:border-lime/60 hover:text-lime text-paper flex items-center justify-center transition active:scale-95 shadow-sm"
                >
                  <svg aria-hidden="true" className={`w-5 h-5 ${mic === "on" ? "text-lime" : "text-paper/50"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    {mic !== "on" && <path strokeLinecap="round" strokeWidth="2" d="M4 4l16 16" />}
                  </svg>
                </button>
                <span aria-hidden className="text-xs text-paper/70 font-medium mt-2">Mic</span>
              </div>

              {/* Camera Control */}
              <div className="flex flex-col items-center">
                <button
                  id="cameraBtn"
                  type="button"
                  aria-pressed={cam === "on"}
                  aria-label={cam === "on" ? "Camera on" : "Camera off"}
                  onClick={toggleCam}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-ink border border-ink-border hover:border-paper/60 text-paper flex items-center justify-center transition active:scale-95 shadow-sm"
                >
                  <svg aria-hidden="true" className={`w-5 h-5 ${cam === "on" ? "text-paper/90" : "text-paper/50"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    {cam !== "on" && <path strokeLinecap="round" strokeWidth="2" d="M4 4l16 16" />}
                  </svg>
                </button>
                <span aria-hidden className="text-xs text-paper/70 font-medium mt-2">Camera</span>
              </div>

              <div aria-hidden className="h-8 w-px bg-ink-border my-auto"></div>

              {/* Repeat Question */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label="Repeat question"
                  onClick={repeat}
                  disabled={!listening}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-ink border border-ink-border hover:border-sky/60 hover:text-sky text-paper flex items-center justify-center transition active:scale-95 shadow-sm group"
                >
                  <svg aria-hidden="true" className="w-5 h-5 text-paper/80 group-hover:text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <span aria-hidden className="text-xs text-paper/70 font-medium mt-2">Repeat</span>
              </div>

              {/* Hint */}
              <div className="flex flex-col items-center relative">
                <button
                  type="button"
                  aria-pressed={showHint}
                  onClick={useHint}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-ink border border-gold/40 hover:border-gold hover:text-gold text-gold flex items-center justify-center transition active:scale-95 shadow-sm group"
                >
                  <svg aria-hidden="true" className="w-5 h-5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span className="sr-only">Hint ({hintsLeft} left)</span>
                  <span aria-hidden className="absolute -top-1 -right-1 bg-gold text-ink font-unbounded text-xs font-bold px-2 py-0.2 rounded-full border border-ink">{hintsLeft}</span>
                </button>
                <span aria-hidden className="text-xs text-gold font-medium mt-2">Hint ({hintsLeft} left)</span>
              </div>

              {/* Done answering */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label="Done answering"
                  onClick={doneAnswering}
                  disabled={!listening}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-ink border border-lime/40 hover:border-lime hover:text-lime text-lime flex items-center justify-center transition active:scale-95 shadow-sm disabled:opacity-40 disabled:active:scale-100"
                >
                  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <span aria-hidden className="text-xs text-lime font-medium mt-2">Done</span>
              </div>
            </div>

            {/* BOTTOM-RIGHT: SMALL SELF-VIEW WITH MIC LEVEL BAR */}
            <div className="w-40 h-28 sm:w-56 sm:h-36 shrink-0 rounded-xl bg-ink-card border border-ink-border relative overflow-hidden shadow-2xl flex flex-col justify-between p-3 group">
              <div className="absolute inset-0 bg-gradient-to-tr from-ink to-[#1C231F] flex items-center justify-center">
                <div aria-hidden className="w-16 h-16 rounded-full bg-ink-border/80 border border-white/10 flex items-center justify-center text-paper font-sora font-semibold text-lg shadow-inner">
                  {initials}
                </div>
                <video ref={videoRef} autoPlay muted playsInline aria-label="Your camera preview" className={`absolute inset-0 w-full h-full object-cover -scale-x-100 ${cam === "on" ? "" : "hidden"}`} />
              </div>

              {/* Candidate Name Tag */}
              <div className="z-10 flex items-center justify-between gap-2">
                <span title={`${firstName} (You)`} className="min-w-0 truncate text-xs bg-ink/80 backdrop-blur-md px-2 py-1 rounded text-paper/80 font-medium border border-white/5">{firstName} (You)</span>
                <span className="shrink-0 whitespace-nowrap text-xs text-lime font-mono">{cam === "on" ? "LIVE" : "CAM OFF"}</span>
              </div>

              {/* MIC LEVEL BAR */}
              <div className="z-10 bg-ink/85 backdrop-blur-md px-3 py-2 rounded-lg border border-white/5 flex items-center space-x-2">
                <svg aria-hidden="true" className={`w-3 h-3 ${mic === "on" ? "text-lime" : "text-paper/40"}`} fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
                <div aria-hidden className="flex-1 flex items-center space-x-1 h-2">
                  {mic === "on" ? (
                    <>
                      <div className="w-1 bg-lime rounded-full wave-bar-1"></div>
                      <div className="w-1 bg-lime rounded-full wave-bar-2"></div>
                      <div className="w-1 bg-lime rounded-full wave-bar-3"></div>
                      <div className="w-1 bg-lime rounded-full wave-bar-4"></div>
                      <div className="w-1 bg-lime rounded-full h-2"></div>
                      <div className="w-1 bg-lime/60 rounded-full h-1.5"></div>
                      <div className="w-1 bg-lime/30 rounded-full h-1"></div>
                    </>
                  ) : (
                    Array.from({ length: 7 }, (_, i) => <div key={i} className="w-1 bg-ink-border rounded-full h-1"></div>)
                  )}
                  <div className="w-1 bg-ink-border rounded-full h-1"></div>
                  <div className="w-1 bg-ink-border rounded-full h-1"></div>
                </div>
                <span className="text-xs text-paper/50 font-mono">{mic === "on" ? "ON" : "OFF"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: INTERVIEW PLAN (Collapsible) */}
        <aside id="planPanel" aria-labelledby="plan-title" hidden={!planOpen} className="w-full lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-ink-border bg-ink-deep flex flex-col transition-all duration-base z-20">
          <div className="p-4 border-b border-ink-border flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span aria-hidden className="w-2 h-2 rounded-full bg-lime"></span>
              <h2 id="plan-title" className="font-sora font-semibold text-xs tracking-caps uppercase text-paper">
                INTERVIEW PLAN
              </h2>
            </div>
            <button type="button" aria-label="Close plan" onClick={() => setPlanOpen(false)} className="-m-2 grid size-tap place-items-center text-paper/40 hover:text-paper rounded-full transition">
              <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <ol className="p-4 flex-1 overflow-y-auto custom-scrollbar space-y-3">
            {plan.map((p, i) =>
              i < stage ? (
                <li key={p.title} className="p-3 rounded-xl bg-ink-card/60 border border-ink-border/70 flex items-start space-x-3 opacity-60">
                  <div className="w-5 h-5 rounded-full bg-lime/20 text-lime flex items-center justify-center text-xs font-bold mt-0.5">
                    <span aria-hidden>✓</span>
                    <span className="sr-only">Done:</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-paper">
                        {i + 1}. {p.title}
                      </span>
                      <span className="text-xs text-paper/40">{p.mins} mins</span>
                    </div>
                    <p className="text-xs text-paper/50 mt-0.5">{p.desc}</p>
                  </div>
                </li>
              ) : i === stage ? (
                <li key={p.title} aria-current="step" className="p-4 rounded-xl bg-ink-card border-2 border-lime/80 shadow-lg relative flex items-start space-x-3">
                  <div aria-hidden className="w-5 h-5 rounded-full bg-lime text-ink flex items-center justify-center text-xs font-bold mt-0.5 shadow-sm">
                    ▶
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-lime">
                        {i + 1}. {p.title} (now)
                      </span>
                      <span className="text-xs font-mono bg-lime/10 text-lime px-2 py-1 rounded border border-lime/30">In Progress</span>
                    </div>
                    <p className="text-xs text-paper/90 mt-1 leading-snug">{p.desc}.</p>
                    <div className="mt-2 pt-2 border-t border-ink-border flex items-center justify-between text-xs text-paper/60">
                      <span>Target answer: ~90s</span>
                      <span className="text-lime">STAR method</span>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={p.title} className="p-3 rounded-xl bg-ink-card/40 border border-ink-border/50 flex items-start space-x-3">
                  <div className="w-5 h-5 rounded-full bg-ink-border text-paper/40 flex items-center justify-center text-xs font-medium mt-0.5">{i + 1}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-paper/70">{p.title}</span>
                      <span className="text-xs text-paper/40">{p.mins} mins</span>
                    </div>
                    <p className="text-xs text-paper/40 mt-0.5">{p.desc}</p>
                  </div>
                </li>
              ),
            )}
          </ol>

          {/* Right Panel Footer Telemetry */}
          <div className="p-4 border-t border-ink-border bg-ink-deep/50 text-xs text-paper/60 space-y-2">
            <div className="flex justify-between items-center">
              <span>Overall Pacing</span>
              <span className="text-paper/80 font-mono">{stats.answers === 0 ? "No answers yet" : stats.wpm === null ? "Typed" : `${stats.wpm} WPM · ${paceLabel(stats.wpm)}`}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Filler Words Detected</span>
              <span className="text-paper/80 font-mono">{stats.answers === 0 ? "No answers yet" : stats.fillerTotal}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Metrics cited</span>
              <span className="text-paper/80 font-mono">{stats.answers === 0 ? "No answers yet" : stats.metrics}</span>
            </div>
          </div>
        </aside>
      </main>

      {/* PRE-CALL CARD MODAL (LIGHTS. CAMERA. HIRED?) */}
      {techOpen && (
        <div className="fixed inset-0 bg-ink-deep/85 backdrop-blur-md z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="tech-title">
          <div className="w-full max-w-lg bg-ink-card border-2 border-ink-border rounded-2xl shadow-2xl p-8 relative overflow-hidden">
            <div aria-hidden className="absolute -top-24 -right-24 w-48 h-48 bg-lime/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span aria-hidden className="w-2 h-2 rounded-full bg-lime"></span>
                <span className="font-sora text-xs font-semibold tracking-caps text-lime uppercase">PRE-CALL TECH CHECK</span>
              </div>
              {phase !== "waiting" && (
              <button
                type="button"
                aria-label="Close tech check"
                onClick={() => {
                  setTechOpen(false);
                  techBtnRef.current?.focus();
                }}
                className="text-paper/40 hover:text-paper p-1 rounded transition text-xs"
              >
                ✕ Esc
              </button>
              )}
            </div>

            <h2 id="tech-title" className="font-anton text-4xl tracking-wide uppercase text-paper mb-2">
              LIGHTS. CAMERA. <span className="text-lime">HIRED?</span>
            </h2>
            <p className="text-xs text-paper/70 mb-6">Let&rsquo;s make sure Naisha can hear your metrics loud and clear before the cameras roll.</p>

            {/* Round Tabs */}
            <nav aria-label="Choose round" className="flex bg-ink p-1 rounded-xl border border-ink-border mb-6">
              {([1, 2] as const).map((r) => (
                <Link
                  key={r}
                  href={`/app/jobs/${jobId}/room?round=${r}`}
                  aria-current={r === round ? "page" : undefined}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold font-sora text-center transition ${r === round ? "bg-lime text-ink shadow-sm" : "text-paper/60 hover:text-paper"}`}
                >
                  {r === 1 ? "Round 1: Role" : "Round 2: HR"}
                </Link>
              ))}
            </nav>

            <div className="space-y-3 mb-6">
              {[
                {
                  name: "Camera",
                  sub: cam === "blocked" ? "Blocked · Allow it from the address bar" : cam === "on" ? "Camera is on" : "Tap the button to test it",
                  label: deviceLabel(cam, "Camera"),
                  ok: deviceOk(cam),

                  d: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
                },
                {
                  name: "Microphone",
                  sub: mic === "blocked" ? "Blocked · Allow it from the address bar" : mic === "on" ? "Mic is on" : "Tap the button to test it",
                  label: deviceLabel(mic, "Mic"),
                  ok: deviceOk(mic),

                  d: "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z",
                },
              ].map((row) => (
                <div key={row.name} className="flex items-center justify-between p-3 rounded-xl bg-ink/70 border border-ink-border">
                  <div className="flex items-center space-x-3">
                    <div aria-hidden className="w-8 h-8 rounded-lg bg-ink-border flex items-center justify-center text-paper/80">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={row.d} />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xs font-medium text-paper">{row.name}</div>
                      <div className="text-xs text-paper/40">{row.sub}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => (row.name === "Camera" ? toggleCam() : toggleMic())} className={`flex items-center space-x-2 text-xs font-medium font-sora ${row.ok ? "text-lime" : "text-paper/70 hover:text-lime"}`}>
                    <span>{row.label}</span>
                    <span aria-hidden className={`w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${row.ok ? "bg-lime/20 text-lime" : "bg-ink-border text-paper/50"}`}>
                      {row.ok ? "✓" : "?"}
                    </span>
                  </button>
                </div>
              ))}

              <div className="flex items-center justify-between p-3 rounded-xl bg-ink/70 border border-ink-border">
                <div className="flex items-center space-x-3">
                  <div aria-hidden className="w-8 h-8 rounded-lg bg-ink-border flex items-center justify-center text-paper/80">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-paper">Connection Health</div>
                    <div className="text-xs text-paper/40">{online ? "You're online" : "You're offline · Check your connection"}</div>
                  </div>
                </div>
                <div className={`flex items-center space-x-2 text-xs font-medium font-sora ${online ? "text-lime" : "text-pink"}`}>
                  <span>{online ? "Network good" : "Offline"}</span>
                  <span aria-hidden className={`w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${online ? "bg-lime/20 text-lime" : "bg-pink/20 text-pink"}`}>
                    {online ? "✓" : "!"}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-ink border border-ink-border text-xs text-paper/60 mb-6 flex items-start space-x-3">
              <svg aria-hidden="true" className="w-4 h-4 text-sky mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="leading-relaxed">Slow internet? Naisha switches to voice-only automatically.</span>
            </div>

            <button
              type="button"
              autoFocus
              onClick={enterRoom}
              className="w-full py-4 bg-lime hover:bg-lime/90 active:scale-[0.99] text-ink font-sora font-bold text-sm rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <span>{phase === "waiting" ? "Enter the room" : "Back to the room"}</span>
              <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            <div className="text-center mt-3 text-xs text-paper/40">{phase === "waiting" ? "Naisha starts talking as soon as you enter." : "Your round keeps going in the background."}</div>
          </div>
        </div>
      )}

      {/* END ROUND CONFIRM (same card as the pre-call modal) */}
      {confirming && (
        <div className="fixed inset-0 bg-ink-deep/85 backdrop-blur-md z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="end-title">
          <div className="w-full max-w-lg bg-ink-card border-2 border-ink-border rounded-2xl shadow-2xl p-8 relative overflow-hidden">
            <div className="flex items-center space-x-2 mb-4">
              <span aria-hidden className="w-2 h-2 rounded-full bg-pink"></span>
              <span className="font-sora text-xs font-semibold tracking-caps text-pink uppercase">CUT. THAT&apos;S A WRAP?</span>
            </div>
            <h2 id="end-title" className="font-anton text-4xl tracking-wide uppercase text-paper mb-2">
              END ROUND {round}?
            </h2>
            <p className="text-xs text-paper/70 mb-6" aria-live="polite">
              {saving
                ? `${savingText} This can take up to a minute.`
                : answered
                  ? "We'll save this round and open your scorecard."
                  : "You haven't answered anything yet, so there's nothing to score. Leave the room?"}
            </p>
            <div className="flex flex-wrap justify-end gap-3">
              {phase !== "done" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setConfirming(false);
                  endBtnRef.current?.focus();
                }}
                className="px-4 py-3 rounded-xl bg-ink border border-ink-border text-xs font-sora font-semibold text-paper/80 hover:text-paper hover:border-paper/40 transition disabled:opacity-50"
              >
                Keep going
              </button>
              )}
              <button
                type="button"
                autoFocus
                disabled={saving}
                aria-busy={saving}
                onClick={endRound}
                className="px-4 py-3 rounded-xl bg-pink text-white text-xs font-sora font-semibold hover:bg-pink/90 active:scale-95 transition disabled:opacity-60"
              >
                {saving ? "Saving…" : answered ? "End & see scorecard" : "Leave room"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
