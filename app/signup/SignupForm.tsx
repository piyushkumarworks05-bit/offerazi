"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/ui/Toast";
import { isDraftComplete, loadDraft, type Draft } from "@/lib/draft";
import { guessCompany, guessRole } from "@/lib/guess";
import { createJobFromDraft } from "@/lib/jobs-client";
import { createClient } from "@/lib/supabase/client";
import { normaliseUrl, validateEmail, validateName, validatePassword } from "@/lib/validation";

type Field = "name" | "email" | "password" | "terms";
type Errors = Partial<Record<Field, string | null>>;

const ROLE_CHIPS = ["Fintech PM", "Founding Eng", "Growth Lead", "AI Architect"];

/** Field message. Stitch has no design for per-field errors; this is a small red line under the field. */
function FieldError({ id, msg }: { id: string; msg?: string | null }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="mt-2 font-body-md text-xs font-bold text-red-ink">
      {msg}
    </p>
  );
}

/** Stitch 02-signup, copied exactly. Only the sample text is swapped for the visitor's real upload. */
export function SignupForm() {
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("");
  const [terms, setTerms] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [duplicate, setDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState<string | null>(null);

  useEffect(() => {
    // Read the browser draft once on mount (not available during server render).
    const d = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(d);
    if (d?.jd) setRole((r) => r || guessRole(d.jd));
  }, []);

  const validators: Record<Field, () => string | null> = {
    name: () => validateName(name),
    email: () => validateEmail(email),
    password: () => validatePassword(password),
    terms: () => (terms ? null : "Tick this to accept the terms."),
  };
  const blur = (f: Field) => () => setErrors((e) => ({ ...e, [f]: validators[f]() }));
  const recheck = (f: Field) => {
    if (errors[f]) setErrors((e) => ({ ...e, [f]: null }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const next: Errors = Object.fromEntries((Object.keys(validators) as Field[]).map((f) => [f, validators[f]()]));
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    setDuplicate(false);
    setStage("Creating your account…");
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim(), target_role: role.trim() || null },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error || !data.user) {
      setSubmitting(false);
      setStage(null);
      const msg = error?.message.toLowerCase() ?? "";
      if (error?.code === "user_already_exists" || msg.includes("already registered") || msg.includes("already exists")) {
        setDuplicate(true);
        return;
      }
      if (error?.code === "weak_password") {
        setErrors((x) => ({ ...x, password: "That password is too easy to guess. Add more characters." }));
        return;
      }
      toast(error?.status === 429 ? "Too many tries. Wait a minute and try again." : "We couldn't create your account. Please try again.", "error");
      return;
    }

    if (!data.session) {
      // Email confirmation is switched on in Supabase: the user has to confirm first.
      setSubmitting(false);
      setStage(null);
      toast("Check your inbox to confirm your email, then log in.", "info");
      return;
    }

    if (!isDraftComplete(draft)) {
      flashToast(`Welcome, ${name.trim().split(" ")[0]}! Add your job to start the prep.`);
      router.replace("/start");
      return;
    }

    setStage("Uploading your CV…");
    const result = await createJobFromDraft(supabase, data.user.id);
    if (!result.ok) {
      flashToast(`Account created, but ${result.message.charAt(0).toLowerCase()}${result.message.slice(1)}`, "error");
      router.replace("/start");
      return;
    }
    router.replace(`/onboarding/${result.jobId}`);
  }

  const company = draft?.url ? guessCompany(normaliseUrl(draft.url) ?? draft.url) : "";
  const dossier = company || role;
  const inputClass =
    "w-full bg-stone-50 border border-stone-200 text-ink-fg pl-12 pr-4 h-field rounded-field font-body-md text-base placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-ink-edge transition-colors";

  return (
    <div className="s02 bg-ink font-body-md text-on-surface antialiased selection:bg-lime selection:text-ink-fg">
      <header className="fixed top-0 left-0 right-0 z-50 bg-ink/90 backdrop-blur-xl border-b border-border-dark">
        <div className="h-topbar max-w-content mx-auto px-page flex items-center justify-between">
          <Link className="flex min-h-tap items-center gap-2 group" href="/" aria-label="Offerazi Premiere home">
            <span className="font-headline-md text-headline-md tracking-wide uppercase text-lime-fg group-hover:opacity-90 transition-opacity">OFFERAZI</span>{" "}
            <span className="font-sticker-label text-sticker-label bg-pink text-ink-fg px-space-xs py-1 rounded -rotate-2 uppercase font-black badge-tactile-wobble" style={{ "--base-rot": "-2deg" } as React.CSSProperties}>
              PREMIERE
            </span>
          </Link>
          <nav className="flex items-center gap-space-lg">
            <Link className="flex min-h-tap items-center gap-2 rounded-md font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="/login">
              <span aria-hidden className="material-symbols-outlined icon-md">login</span>
              <span>Log in</span>
            </Link>
            <div aria-hidden className="w-9 h-9 rounded-full bg-surface-container-high border border-border-dark flex items-center justify-center text-lime-fg">
              <span className="material-symbols-outlined icon-md">person</span>
            </div>
          </nav>
        </div>
      </header>
      <main id="main" className="w-full pt-topbar bg-ink min-h-[calc(100vh-var(--spacing-topbar))]">
        <div className="flex flex-col w-full items-center justify-center py-8 sm:py-12 px-page relative overflow-hidden">
          {/* Spotlight & Filmi Atmospheric Ambient Glows */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[400px] bg-gradient-to-b from-gold/15 via-pink/10 to-transparent blur-[140px] rounded-full pointer-events-none"></div>
          <div className="absolute top-1/2 -left-32 w-[500px] h-[500px] bg-lime/10 blur-[150px] rounded-full pointer-events-none"></div>
          <div className="absolute bottom-10 -right-32 w-[520px] h-[520px] bg-pink/10 blur-[150px] rounded-full pointer-events-none"></div>
          {/* Live Cinema Ticker Bar Above Ticket */}
          <div className="w-full max-w-5xl mb-4 flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-card-dark border border-border-dark rounded-full shadow-lg text-on-surface-variant font-label-caps text-label-caps uppercase">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-lime animate-ping"></span>
              <span className="text-lime-fg font-bold tracking-wider">BOX OFFICE LIVE:</span>
              <span className="text-on-surface font-mono-receipt text-xs">MUMBAI (70MM) • SF • BENGALURU • LONDON</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-gold-fg flex items-center gap-1 font-mono-receipt text-xs">
                <span aria-hidden className="material-symbols-outlined icon-sm">confirmation_number</span>
                AUD-01 • BALCONY ROW-A • SEAT-07
              </span>
              <span className="hidden sm:inline bg-pink/20 text-pink-bright-fg border border-pink/30 px-2 py-1 rounded text-xs font-bold">HOUSEFULL</span>
            </div>
          </div>
          {/* OVERSIZED AUTHENTIC HYBRID: THERMAL BOX-OFFICE RECEIPT + VIP PREMIERE STUB */}
          <form
            noValidate
            onSubmit={onSubmit}
            className="relative w-full max-w-5xl bg-paper text-ink-fg rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(255,182,39,0.18)] flex flex-col lg:flex-row overflow-visible border-2 border-stone-300"
          >
            {/* AUTHENTIC TOP & BOTTOM SEMICIRCULAR CUT NOTCHES (Ticket Perforation) */}
            <div className="hidden lg:block absolute -top-5 left-[67%] -translate-x-1/2 w-10 h-10 bg-ink rounded-full z-40 border-2 border-stone-700 shadow-inner"></div>
            <div className="hidden lg:block absolute -bottom-5 left-[67%] -translate-x-1/2 w-10 h-10 bg-ink rounded-full z-40 border-2 border-stone-700 shadow-inner"></div>
            {/* LEFT MAIN SECTION: THERMAL RECEIPT & ADMIT PASS */}
            <div className="flex-1 p-6 sm:p-8 lg:p-12 flex flex-col justify-between relative bg-paper rounded-t-2xl lg:rounded-tr-none lg:rounded-l-2xl">
              {/* Vintage Filmi Watermark Stamp */}
              <div aria-hidden className="absolute right-6 top-10 opacity-[0.04] pointer-events-none text-right font-headline-lg text-[130px] leading-none text-ink-fg select-none font-black tracking-tighter">
                HOUSEFULL
              </div>
              {/* RECEIPT HEADER & TICKET METADATA */}
              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-dashed border-stone-300">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="bg-pink text-ink-fg font-sticker-label text-sticker-label px-3 py-1 rounded -rotate-2 uppercase shadow-sm font-black tracking-caps badge-tactile-wobble" style={{ "--base-rot": "-2deg" } as React.CSSProperties}>
                      FIRST DAY FIRST SHOW
                    </span>
                    <span className="bg-lime text-ink-fg font-label-caps text-xs px-2 py-1 rounded rotate-1 font-black uppercase tracking-caps border border-ink-edge/20 shadow-sm badge-tactile-wobble" style={{ "--base-rot": "1deg" } as React.CSSProperties}>
                      ★ 100% SCRIPT READY
                    </span>
                    <span className="border-2 border-amber-ink text-amber-ink font-mono-receipt text-xs font-bold px-2 py-1 rounded uppercase -rotate-1 badge-tactile-wobble" style={{ "--base-rot": "-1deg" } as React.CSSProperties}>
                      OFFICIAL ADMIT ONE
                    </span>
                  </div>
                  <div className="text-right font-mono-receipt text-xs text-stone-600">
                    <span className="font-bold text-ink-fg">SERIAL:</span> OFFR-TK-2026-VIP
                  </div>
                </div>
                {/* Main Cinema Title & Monospace Timestamp */}
                <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-stone-700 text-xs font-mono-receipt font-bold tracking-caps uppercase mb-1">
                      <span aria-hidden className="material-symbols-outlined text-gold-fg text-base">theaters</span>
                      OFFERAZI TALKIES 70MM • BOX-OFFICE DISPATCH
                    </div>
                    <h1 className="font-headline-lg text-3xl sm:text-5xl uppercase text-ink-fg tracking-tight leading-none">
                      CLAIM YOUR <span className="text-orange-deep-fg">CLOSE-UP</span>
                    </h1>
                  </div>
                  <div className="bg-stone-100 border border-stone-300 px-3 py-2 rounded text-left sm:text-right font-mono-receipt text-xs leading-tight text-stone-700">
                    <div><strong className="text-ink-fg">DATE:</strong> TUE 24 MAR 2026</div>
                    <div><strong className="text-ink-fg">SHOWTIME:</strong> 19:30 IST</div>
                    <div><strong className="text-ink-fg">HALL:</strong> MARATHA MANDIR 70MM</div>
                  </div>
                </div>
                <p className="font-body-md text-stone-600 text-sm mt-2 max-w-xl">
                  One tailored audition script, infinite mock takes with Naisha AI, zero recruiter surveillance.
                </p>
              </div>
              {/* FORM INPUTS: ITEMISED BOX-OFFICE RECEIPT LEDGER */}
              <div className="mt-6 space-y-4 relative z-10 font-mono-receipt text-xs">
                {duplicate && (
                  <div role="alert" className="bg-white/80 p-3 rounded border border-red-ink shadow-sm font-body-md text-xs text-ink-fg">
                    That email already has an account.{" "}
                    <Link className="text-ink-fg font-bold hover:underline underline-offset-2" href="/login">
                      Log in instead?
                    </Link>{" "}
                    Your upload is saved.
                  </div>
                )}
                {/* ITEM 01: [CANDIDATE ADMIT] Full Name */}
                <div className="bg-white/80 p-3 rounded border border-stone-300 shadow-sm transition-all focus-within:border-ink-edge focus-within:bg-white">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                    <label htmlFor="name-input" className="flex items-center gap-2 text-ink-fg font-bold">
                      <span className="bg-ink text-white-fg px-1 py-0.2 rounded text-xs">ITEM 01</span> Name
                    </label>
                    <span aria-hidden className="text-stone-600 font-mono-receipt hidden sm:inline">. . . . . . . . . . . . . .</span>
                    <span className="text-orange-deep-fg font-bold font-mono-receipt">REQUIRED</span>
                  </div>
                  <div className="relative flex items-center mt-2">
                    <span aria-hidden className="material-symbols-outlined absolute left-3 text-stone-600 icon-md">badge</span>
                    <input
                      className={inputClass}
                      id="name-input"
                      placeholder="e.g. Piyush Sharma"
                      required
                      type="text"
                      autoComplete="name"
                      value={name}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      onChange={(e) => {
                        setName(e.target.value);
                        recheck("name");
                      }}
                      onBlur={blur("name")}
                    />
                  </div>
                  <FieldError id="name-error" msg={errors.name} />
                </div>
                {/* ITEM 02: [DISPATCH INBOX] Official Email */}
                <div className="bg-white/80 p-3 rounded border border-stone-300 shadow-sm transition-all focus-within:border-ink-edge focus-within:bg-white">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                    <label htmlFor="email-input" className="flex items-center gap-2 text-ink-fg font-bold">
                      <span className="bg-ink text-white-fg px-1 py-0.2 rounded text-xs">ITEM 02</span> Email
                    </label>
                    <span aria-hidden className="text-stone-600 font-mono-receipt hidden sm:inline">. . . . . . . .</span>
                    <span className="text-on-primary-fixed-variant font-bold font-mono-receipt">CONFIDENTIAL</span>
                  </div>
                  <div className="relative flex items-center mt-2">
                    <span aria-hidden className="material-symbols-outlined absolute left-3 text-stone-600 icon-md">alternate_email</span>
                    <input
                      className={inputClass}
                      id="email-input"
                      placeholder="e.g. name@company.com"
                      required
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setDuplicate(false);
                        recheck("email");
                      }}
                      onBlur={blur("email")}
                    />
                  </div>
                  <FieldError id="email-error" msg={errors.email} />
                </div>
                {/* ITEM 03: [SECURITY SCRIPT] Password */}
                <div className="bg-white/80 p-3 rounded border border-stone-300 shadow-sm transition-all focus-within:border-ink-edge focus-within:bg-white">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                    <label htmlFor="password-input" className="flex items-center gap-2 text-ink-fg font-bold">
                      <span className="bg-ink text-white-fg px-1 py-0.2 rounded text-xs">ITEM 03</span> Password
                    </label>
                    <span aria-hidden className="text-stone-600 font-mono-receipt hidden sm:inline">. . . . . . . .</span>
                    <span className="bg-lime/40 text-ink-fg font-bold px-2 py-1 rounded text-xs badge-tactile-wobble">BLOCKBUSTER: 100% BULLETPROOF</span>
                  </div>
                  <div className="relative flex items-center mt-2">
                    <span aria-hidden className="material-symbols-outlined absolute left-3 text-stone-600 icon-md">key</span>
                    <input
                      className="w-full bg-stone-50 border border-stone-200 text-ink-fg pl-12 pr-12 h-field rounded-field font-body-md text-base placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-ink-edge transition-colors"
                      id="password-input"
                      placeholder="Minimum 8 characters (bulletproof)"
                      required
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      aria-invalid={!!errors.password}
                      aria-describedby={errors.password ? "password-error" : undefined}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        recheck("password");
                      }}
                      onBlur={blur("password")}
                    />
                    <button
                      className="tap-target absolute right-3 text-stone-600 hover:text-ink-fg transition-colors"
                      title="Toggle passphrase visibility"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      <span aria-hidden className="material-symbols-outlined icon-md">{showPassword ? "visibility_off" : "visibility"}</span>
                    </button>
                  </div>
                  <FieldError id="password-error" msg={errors.password} />
                </div>
                {/* ITEM 04: [ROLE AUDITION] Target Track */}
                <div className="bg-white/80 p-3 rounded border border-stone-300 shadow-sm transition-all focus-within:border-ink-edge focus-within:bg-white">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-1">
                    <label htmlFor="role-input" className="flex items-center gap-2 text-ink-fg font-bold">
                      <span className="bg-ink text-white-fg px-1 py-0.2 rounded text-xs">ITEM 04</span>
                      [ROLE AUDITION] TARGET TRACK SELECTION
                    </label>
                    <span aria-hidden className="text-stone-600 font-mono-receipt hidden sm:inline">. . . . . . . . .</span>
                    <span className="text-gold-fg font-bold bg-ink px-2 py-1 rounded text-xs badge-tactile-wobble">CASTING CALL</span>
                  </div>
                  <div className="relative flex items-center mt-2">
                    <span aria-hidden className="material-symbols-outlined absolute left-3 text-stone-600 icon-md">theater_comedy</span>
                    <input
                      className="w-full bg-stone-50 border border-stone-200 text-ink-fg pl-12 pr-4 h-field rounded-field font-body-md text-base font-semibold focus:outline-none focus:bg-white focus:border-ink-edge transition-colors"
                      id="role-input"
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Fintech Product Lead"
                    />
                  </div>
                  {/* Ticket Add-On Role Chips */}
                  <div className="flex flex-wrap items-center gap-2 mt-2 font-mono-receipt text-xs">
                    <span className="basis-full sm:basis-auto text-stone-600 text-xs font-bold uppercase">ADD-ON CHIPS:</span>
                    {ROLE_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        className="tap-target inline-flex h-chip items-center px-3 rounded-full bg-stone-200 hover:bg-gold hover:text-ink-fg border border-stone-300 font-bold transition-all text-stone-800"
                        type="button"
                        onClick={() => setRole(chip)}
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>
                {/* RECEIPT ITEMISED FARE SUMMARY LEDGER */}
                <div className="bg-stone-100 p-4 rounded-lg border border-stone-300 space-y-1 font-mono-receipt text-xs text-stone-700">
                  <div className="flex justify-between items-center pb-1 border-b border-stone-300 font-bold text-ink-fg text-xs">
                    <span>BOX-OFFICE ITEMIZATION</span>
                    <span>LEDGER AMOUNT</span>
                  </div>
                  <div className="flex justify-between items-center text-stone-600">
                    <span>Base Admit Ticket (Row A, Balcony)</span>
                    <span className="font-bold text-stone-900">₹0.00</span>
                  </div>
                  <div className="flex justify-between items-center text-stone-600">
                    <span>Naisha AI 2x Mock Interrogations</span>
                    <span className="text-on-primary-fixed-variant font-bold">₹0.00 [COMPLIMENTARY]</span>
                  </div>
                  <div className="flex justify-between items-center text-stone-600">
                    <span>Leaked Question Intel &amp; Dossier</span>
                    <span className="text-orange-deep-fg font-bold">₹0.00 [UNLOCKED]</span>
                  </div>
                  <div className="flex justify-between items-center text-stone-600">
                    <span>Entertainment &amp; Filmi GST Tax</span>
                    <span className="font-bold text-stone-900">₹0.00</span>
                  </div>
                  <div className="pt-2 border-t-2 border-dashed border-stone-400 flex justify-between items-center font-bold text-xs text-ink-fg">
                    <span className="tracking-wider">TOTAL BOX-OFFICE FARE</span>
                    <span className="bg-lime text-ink-fg px-2 py-1 rounded font-black tracking-widest text-sm">₹0.00 / FREE PREMIERE PASS</span>
                  </div>
                </div>
                {/* Terms of Service Checkbox */}
                <div>
                  <div className="flex items-start gap-2 pt-1 font-body-md text-xs text-stone-700">
                    <input
                      className="mt-0.5 w-4 h-4 rounded border-stone-400 text-ink-fg accent-lime focus:ring-0 cursor-pointer"
                      id="terms-check"
                      type="checkbox"
                      checked={terms}
                      aria-invalid={!!errors.terms}
                      aria-describedby={errors.terms ? "terms-error" : undefined}
                      onChange={(e) => {
                        setTerms(e.target.checked);
                        if (e.target.checked) setErrors((x) => ({ ...x, terms: null }));
                      }}
                    />
                    <label className="cursor-pointer select-none" htmlFor="terms-check">
                      Admit subject to terms of service. <strong className="text-ink-fg">Zero recruiter surveillance guaranteed.</strong> Delays on recruiter feedback penalised automatically.
                    </label>
                  </div>
                  <FieldError id="terms-error" msg={errors.terms} />
                </div>
                {/* Scannable Barcode & Serial */}
                <div className="pt-2" aria-hidden>
                  <div className="bg-white border border-stone-300 p-3 rounded text-center shadow-inner">
                    <div className="flex items-center justify-center gap-1 h-9 px-2">
                      <span className="w-1 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-2 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-1.5 bg-ink h-full"></span><span className="w-1 bg-ink h-full"></span><span className="w-3 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-2 bg-ink h-full"></span><span className="w-1 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-2 bg-ink h-full"></span><span className="w-1.5 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-2 bg-ink h-full"></span><span className="w-1 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-3 bg-ink h-full"></span><span className="w-1 bg-ink h-full"></span><span className="w-2 bg-ink h-full"></span><span className="w-0.5 bg-ink h-full"></span><span className="w-1 bg-ink h-full"></span>
                    </div>
                    <p className="font-mono-receipt text-xs text-stone-700 tracking-caps font-bold mt-1 uppercase">
                      * OFFR-TICKET-2026-VIP // AUD-01 // ROW-A // SEAT-07 *
                    </p>
                  </div>
                </div>
              </div>
            </div>
            {/* PERFORATED TEAR DIVIDER (TEAR ALONG DOTTED LINE) */}
            <div aria-hidden className="relative w-full lg:w-14 flex lg:flex-col items-center justify-between py-3 lg:py-12 bg-paper-warm border-t lg:border-t-0 lg:border-l border-dashed border-stone-400">
              <div className="hidden lg:block absolute inset-y-10 left-1/2 -translate-x-1/2 border-r-2 border-dashed border-stone-500"></div>
              <div className="block lg:hidden w-full border-b-2 border-dashed border-stone-500 my-2"></div>
              <div className="z-20 bg-paper border-2 border-stone-500 text-ink-fg rounded-full p-2 flex items-center justify-center shadow-md rotate-90 lg:rotate-0">
                <span className="material-symbols-outlined icon-md">content_cut</span>
              </div>
              <div className="hidden lg:block z-20 [writing-mode:vertical-rl] rotate-180 font-mono-receipt text-xs uppercase tracking-caps text-stone-700 font-bold select-none">
                TEAR ALONG DOTTED LINE ✂
              </div>
              <div className="hidden lg:flex z-20 w-3 h-3 rounded-full bg-stone-400"></div>
            </div>
            {/* RIGHT SECTION: DETACHABLE VIP PREMIERE TEAR STUB */}
            <div className="w-full lg:w-[350px] bg-paper p-6 sm:p-8 flex flex-col justify-between rounded-b-2xl lg:rounded-bl-none lg:rounded-r-2xl relative overflow-hidden border-t lg:border-t-0">
              <div className="absolute -right-20 -top-20 w-52 h-52 rounded-full bg-gold/20 blur-2xl pointer-events-none"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono-receipt text-xs uppercase font-bold text-orange-deep-fg tracking-caps block">PASS NO. #0094-VIP</span>
                    <h2 className="font-headline-lg text-4xl text-ink-fg uppercase tracking-wide font-black leading-tight">STUB</h2>
                    <span className="font-mono-receipt text-xs uppercase tracking-caps text-stone-600">AUDITORIUM PASS</span>
                  </div>
                  <div className="bg-gold text-ink-fg border-2 border-ink-edge px-3 py-1 rounded rotate-3 shadow-md flex items-center gap-1 font-bold badge-tactile-wobble" style={{ "--base-rot": "3deg" } as React.CSSProperties}>
                    <span aria-hidden className="material-symbols-outlined text-sm font-bold">stars</span>
                    <span className="font-label-caps text-xs uppercase tracking-caps">ALL ACCESS</span>
                  </div>
                </div>
                {/* Admission Seat Grid */}
                <div className="mt-4 grid grid-cols-3 gap-1 bg-stone-100 p-2 rounded border border-stone-300 font-mono-receipt text-center">
                  <div>
                    <div className="text-xs text-stone-600 uppercase">SCREEN</div>
                    <div className="text-sm font-bold text-ink-fg">01</div>
                  </div>
                  <div className="border-x border-stone-300">
                    <div className="text-xs text-stone-600 uppercase">ROW</div>
                    <div className="text-sm font-bold text-ink-fg">A</div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-600 uppercase">SEAT</div>
                    <div className="text-sm font-bold text-ink-fg">12</div>
                  </div>
                </div>
                {/* VIP Inclusions List with Neon Accents */}
                <div className="mt-6 bg-white border border-stone-300 p-4 rounded-xl shadow-sm">
                  <div className="flex items-center gap-2 mb-2 pb-1 border-b border-stone-200">
                    <span aria-hidden className="material-symbols-outlined text-orange-deep-fg text-lg">hotel_class</span>
                    <span className="font-title-md text-xs font-bold text-ink-fg uppercase tracking-caps">VIP ADMISSION INCLUSIONS</span>
                  </div>
                  <ul className="space-y-2 font-body-md text-xs text-stone-700">
                    {[dossier ? `1 Bespoke Role Dossier (${dossier})` : "1 Bespoke Role Dossier", "2 AI Mock Rounds with Naisha", "Frame-by-Frame Telemetry Scorecard", "100% Unvarnished Director Debrief"].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span aria-hidden className="material-symbols-outlined text-lime-fg bg-ink rounded-full icon-sm p-1">check</span>
                        <span className="font-medium text-ink-fg">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {/* Punchy Quote Callout */}
                <div className="mt-4 p-3 bg-stone-100 rounded-lg border-l-4 border-gold text-stone-800">
                  <p className="font-title-md text-xs italic font-semibold leading-relaxed">“Permission, not a target. Makeover, not a fake-over.”</p>
                </div>
              </div>
              {/* Main Action Button & Footer Meta */}
              <div className="mt-6 pt-2 relative z-10 flex flex-col gap-3">
                <button
                  className="group w-full h-control-lg px-4 rounded-full bg-lime text-ink-fg font-headline-md text-xl uppercase tracking-wide flex items-center justify-center gap-2 border-2 border-ink-edge shadow-[0_6px_0px_var(--c-ink)] hover:shadow-[0_2px_0px_var(--c-ink)] hover:translate-y-1 hover:bg-gold transition-all duration-fast cursor-pointer active:scale-[0.98]"
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  <span className="tracking-wide">{submitting ? stage ?? "Working…" : "CLAIM TICKET & PREP"}</span>
                  <span aria-hidden className={`material-symbols-outlined font-black ${submitting ? "animate-spin" : "group-hover:translate-x-1.5 transition-transform"}`}>
                    {submitting ? "progress_activity" : "arrow_forward"}
                  </span>
                </button>
                <div className="text-center font-body-md text-xs text-stone-600">
                  Already holding a ticket?
                  <Link className="text-ink-fg font-bold hover:underline underline-offset-2 ml-1" href="/login">
                    Log in here
                  </Link>
                </div>
                <div className="pt-2 text-center font-mono-receipt text-xs text-stone-600 uppercase tracking-caps border-t border-dashed border-stone-300">
                  ★ ADMIT ONE CANDIDATE • STRICTLY NON-TRANSFERABLE ★
                </div>
              </div>
            </div>
          </form>
          {/* Tabloid Cinema Bottom Disclaimer */}
          <div className="mt-6 text-center max-w-xl">
            <p className="font-label-caps text-xs text-on-surface-variant/70 tracking-caps uppercase">
              ★ Made with love, real movie popcorn butter, and mild candidate adrenaline. Zero hiring managers harmed in production. ★
            </p>
          </div>
        </div>
      </main>
      <footer className="w-full bg-surface-container-lowest py-space-lg shadow-[0_-1px_8px_rgba(0,0,0,0.3)]">
        <div className="max-w-content mx-auto px-page flex flex-col sm:flex-row items-center justify-between gap-space-sm text-center sm:text-left">
          <p className="font-label-caps text-label-caps uppercase tracking-caps text-on-surface-variant">© 2025 OFFERAZI PRODUCTIONS. ALL PRIVILEGES RESERVED. NO PAPARAZZI SOLICITATION.</p>
          <div className="flex items-center gap-space-md font-label-caps text-label-caps uppercase text-on-surface-variant">
            <Link className="hover:text-on-surface transition-colors" href="/terms">Terms</Link>
            <span aria-hidden className="text-surface-variant">•</span>
            <Link className="hover:text-on-surface transition-colors" href="/privacy">Privacy</Link>
            <span aria-hidden className="text-surface-variant">•</span>
            <Link className="hover:text-on-surface transition-colors" href="/#faq">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
