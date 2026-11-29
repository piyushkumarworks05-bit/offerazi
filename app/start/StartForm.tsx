"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { StitchTopBar } from "@/components/stitch/StitchTopBar";
import { StitchFooter } from "@/components/stitch/StitchFooter";
import { loadDraft, loadDraftFile, saveDraft, saveDraftFile } from "@/lib/draft";
import { createJobFromDraft } from "@/lib/jobs-client";
import { createClient } from "@/lib/supabase/client";
import { JD_MIN_CHARS, normaliseUrl, validateCv, validateJd, validateUrl } from "@/lib/validation";

type Errors = { cv?: string | null; jd?: string | null; url?: string | null };

/** Helper line under each card. When the card has an error, the same row shows it in pink. */
function Helper({ icon, tone, text, error }: { icon: string; tone: string; text: string; error?: string | null }) {
  return (
    <div className="pt-space-md mt-space-md flex items-center gap-space-xs text-on-surface-variant">
      <span className={`material-symbols-outlined ${error ? "text-pink-fg" : tone} icon-md`}>{error ? "error" : icon}</span>
      {error ? (
        <p role="alert" className="font-body-sm text-body-sm text-pink-fg">
          {error}
        </p>
      ) : (
        <p className="font-body-sm text-body-sm italic">{text}</p>
      )}
    </div>
  );
}

/** Copied exactly from Stitch 05-upload, wired to the draft + job creation. */
export function StartForm({ userId }: { userId: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [restored, setRestored] = useState(false);

  // Restore the draft after a refresh.
  useEffect(() => {
    let alive = true;
    (async () => {
      const d = loadDraft();
      const f = await loadDraftFile();
      if (!alive) return;
      if (d) {
        setJd(d.jd);
        setUrl(d.url);
      }
      if (f) setFile(f);
      setRestored(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  /** Stitch's paparazzi flash. Skipped when the visitor prefers reduced motion. */
  function flashBurst(full: boolean) {
    const el = flash.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!full) {
      el.style.opacity = "0.15";
      setTimeout(() => (el.style.opacity = "0"), 150);
      return;
    }
    el.style.opacity = "0.9";
    setTimeout(() => {
      el.style.opacity = "0.1";
      setTimeout(() => {
        el.style.opacity = "0.8";
        setTimeout(() => (el.style.opacity = "0"), 120);
      }, 90);
    }, 80);
  }

  function pickFile(f: File | null) {
    if (!f) return;
    const err = validateCv(f);
    setErrors((e) => ({ ...e, cv: err }));
    if (err) return;
    setFile(f);
    saveDraft({ cvName: f.name, cvSize: f.size });
    void saveDraftFile(f);
  }

  async function pasteJd() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast("Your clipboard is empty. Copy the job description first.", "info");
        return;
      }
      setJd(text);
      saveDraft({ jd: text });
      setErrors((e) => ({ ...e, jd: validateJd(text) }));
    } catch {
      toast("Your browser blocked clipboard access. Paste with Ctrl+V instead.", "info");
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const next: Errors = { cv: validateCv(file), jd: validateJd(jd), url: validateUrl(url) };
    setErrors(next);
    if (next.cv || next.jd || next.url) {
      toast("A few things need fixing before the shoot.", "error");
      return;
    }
    flashBurst(true);
    setSubmitting(true);
    const clean = normaliseUrl(url)!;
    setUrl(clean);
    saveDraft({ jd, url: clean, cvName: file!.name, cvSize: file!.size });
    await saveDraftFile(file);

    if (!userId) {
      router.push("/signup");
      return;
    }
    const result = await createJobFromDraft(createClient(), userId);
    if (!result.ok) {
      toast(result.message, "error");
      setSubmitting(false);
      return;
    }
    router.push(`/onboarding/${result.jobId}`);
  }

  return (
    <div className="s05 bg-ink font-body-md text-on-surface antialiased">
      <StitchTopBar signedIn={!!userId} />
      <main id="main" className="w-full pt-topbar bg-ink min-h-[calc(100vh-var(--spacing-topbar))] flex flex-col justify-between">
        <div className="w-full flex-1 max-w-content mx-auto px-page py-12">
          <div className="flex flex-col w-full relative">
            <form className="contents" onSubmit={onSubmit} noValidate>
              {/* Ambient Spotlight & Paparazzi Flash Overlays */}
              <div ref={flash} className="pointer-events-none fixed inset-0 z-50 bg-white opacity-0 transition-opacity duration-fast" id="flash-overlay"></div>
              {/* Subtle Retro Sunburst & Stage Spotlight Behind Hero */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-[1200px] h-[480px] pointer-events-none opacity-20 overflow-hidden">
                <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink via-ink to-transparent blur-3xl"></div>
              </div>
              {/* 1. HEADER & HERO */}
              <section className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto mb-space-xl">
                <div className="inline-flex items-center gap-space-xs px-space-md py-2 rounded-full bg-card-dark border-0 shadow-md mb-space-md">
                  <span className="w-2.5 h-2.5 rounded-full bg-lime animate-pulse"></span>
                  <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-caps">STEP 1 OF 2 · YOUR JOB</span>
                  <span className="text-outline-variant font-label-caps text-label-caps">/</span>
                  <span className="font-label-caps text-label-caps text-lime-fg">PRE-PRODUCTION</span>
                </div>
                <div className="relative inline-block mb-space-sm">
                  <h1 className="font-display-hero text-headline-lg md:text-display-hero text-primary-fg tracking-tight uppercase leading-none select-none">
                    CASTING CALL: <span className="text-lime-fg">YOU.</span>
                  </h1>
                  <div className="absolute -top-4 -right-6 md:-right-24 rotate-[-4deg] hover:rotate-[-1deg] transition-transform duration-fast cursor-default bg-gold px-4 py-2 rounded shadow-[3px_3px_0px_var(--c-shadow)]">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-ink-fg icon-sm font-bold">photo_camera</span>
                      <span className="font-headline-md text-sticker-label text-ink-fg uppercase tracking-caps whitespace-nowrap">PAPARAZZI ON STANDBY</span>
                    </div>
                  </div>
                </div>
                <p className="font-title-lg text-title-lg text-on-surface-variant max-w-xl">Three inputs. One job. We handle the drama.</p>
              </section>
              {/* 2. THREE INPUT TICKET CARDS (3-COLUMN BENTO) */}
              <section className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-space-lg mb-space-xl">
                {/* CARD 01: YOUR CV */}
                <div className="group relative flex flex-col justify-between bg-card-dark rounded-xl p-space-lg shadow-xl hover:-translate-y-1 transition-all duration-base">
                  <div>
                    <div className="flex items-center justify-between mb-space-md">
                      <div className="w-10 h-10 rounded-lg bg-pink flex items-center justify-center shadow-[2px_2px_0px_var(--c-shadow)]">
                        <span className="font-headline-md text-headline-md text-ink-fg leading-none">01</span>
                      </div>
                      <span className="font-label-caps text-label-caps uppercase text-pink-fg tracking-caps">ACTOR&apos;S PROFILE</span>
                    </div>
                    <h2 className="font-title-lg text-title-lg text-primary-fg uppercase mb-space-xs">Your CV</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Upload the master script of your life.</p>
                    <div
                      className="relative rounded-lg bg-surface-container-lowest p-space-md flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-fast hover:bg-surface-container-low min-h-[170px]"
                      id="drop-zone"
                      onClick={() => fileInput.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        pickFile(e.dataTransfer.files?.[0] ?? null);
                      }}
                    >
                      <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-card-dark"></div>
                      <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-card-dark"></div>
                      <input
                        ref={fileInput}
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="hidden"
                        id="file-input"
                        type="file"
                        aria-label="Upload your CV (PDF or DOCX, up to 5 MB)"
                        aria-invalid={errors.cv ? true : undefined}
                        onChange={(e) => {
                          pickFile(e.target.files?.[0] ?? null);
                          e.target.value = "";
                        }}
                      />
                      <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center mb-space-sm group-hover:scale-105 transition-transform">
                        <span className="material-symbols-outlined text-pink-fg icon-lg">movie_filter</span>
                      </div>
                      {file ? (
                        <p className="font-title-md text-title-md text-primary-fg mb-1 text-lime-fg" id="file-status" data-testid="cv-name">
                          {file.name}
                        </p>
                      ) : (
                        <p className="font-title-md text-title-md text-primary-fg mb-1" id="file-status">
                          PDF or DOCX, up to 5 MB
                        </p>
                      )}
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">Drag and drop file here</p>
                      <button
                        className="tap-target inline-flex h-control-sm items-center px-4 rounded-full bg-surface-bright hover:bg-surface-container-highest text-primary-fg font-body-sm text-body-sm transition-colors"
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInput.current?.click();
                        }}
                      >
                        Browse files
                      </button>
                    </div>
                  </div>
                  <Helper icon="verified" tone="text-pink-fg" text="Upload it. We've seen worse. Probably." error={errors.cv} />
                </div>
                {/* CARD 02: JOB DESCRIPTION */}
                <div className="group relative flex flex-col justify-between bg-card-dark rounded-xl p-space-lg shadow-xl hover:-translate-y-1 transition-all duration-base">
                  <div>
                    <div className="flex items-center justify-between mb-space-md">
                      <div className="w-10 h-10 rounded-lg bg-sky flex items-center justify-center shadow-[2px_2px_0px_var(--c-shadow)]">
                        <span className="font-headline-md text-headline-md text-ink-fg leading-none">02</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="tap-target flex h-control-sm items-center gap-1 px-3 rounded-full bg-surface-container-highest hover:bg-surface-bright text-sky-fg font-label-caps text-label-caps transition-colors"
                          id="paste-btn"
                          type="button"
                          onClick={pasteJd}
                        >
                          <span className="material-symbols-outlined icon-sm">content_paste</span>
                          PASTE CLIPBOARD
                        </button>
                      </div>
                    </div>
                    <h2 className="font-title-lg text-title-lg text-primary-fg uppercase mb-space-xs">Job description</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Paste what they claim they are looking for.</p>
                    <div className="relative rounded-lg bg-surface-container-lowest p-space-sm">
                      <textarea
                        className="w-full bg-transparent resize-none outline-none font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant/50 p-space-xs"
                        id="jd-input"
                        placeholder="Paste the full JD. Yes, the boring bits too... (Requires 10+ years experience in a 3-year-old framework)"
                        rows={5}
                        value={jd}
                        aria-invalid={errors.jd ? true : undefined}
                        onChange={(e) => {
                          setJd(e.target.value);
                          saveDraft({ jd: e.target.value });
                          if (errors.jd) setErrors((x) => ({ ...x, jd: validateJd(e.target.value) }));
                        }}
                        onBlur={() => setErrors((x) => ({ ...x, jd: validateJd(jd) }))}
                      ></textarea>
                      <div className="flex justify-between items-center px-space-xs pt-1">
                        <label className="font-label-caps text-label-caps text-on-surface-variant/60 uppercase" htmlFor="jd-input">
                          RAW ROLE SPECS
                        </label>
                        <span className={`font-label-caps text-label-caps ${jd.length >= JD_MIN_CHARS ? "text-lime-fg" : "text-sky-fg"}`} id="char-counter" aria-live="polite">
                          {jd.length} CHARS
                        </span>
                      </div>
                    </div>
                  </div>
                  <Helper icon="psychology_alt" tone="text-sky-fg" text="Every requirement, buzzword, and unreasonable expectation." error={errors.jd} />
                </div>
                {/* CARD 03: COMPANY WEBSITE */}
                <div className="group relative flex flex-col justify-between bg-card-dark rounded-xl p-space-lg shadow-xl hover:-translate-y-1 transition-all duration-base">
                  <div>
                    <div className="flex items-center justify-between mb-space-md">
                      <div className="w-10 h-10 rounded-lg bg-lime flex items-center justify-center shadow-[2px_2px_0px_var(--c-shadow)]">
                        <span className="font-headline-md text-headline-md text-ink-fg leading-none">03</span>
                      </div>
                      <span className="font-label-caps text-label-caps uppercase text-lime-fg tracking-caps">INTELLIGENCE</span>
                    </div>
                    <h2 className="font-title-lg text-title-lg text-primary-fg uppercase mb-space-xs">Company website</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">Where our sleuths go to gather insider dirt.</p>
                    <div className="rounded-lg bg-surface-container-lowest p-space-md flex flex-col justify-center min-h-[170px]">
                      <label className="font-label-caps text-label-caps text-on-surface-variant mb-2 block uppercase" htmlFor="company-url">
                        Target URL
                      </label>
                      <div className="flex h-field items-center rounded-field bg-surface-container-high px-4 focus-within:ring-2 focus-within:ring-lime">
                        <span className="font-body-sm text-body-sm text-lime-fg select-none font-bold mr-1">https://</span>
                        <input
                          className="bg-transparent flex-1 h-full outline-none font-body-sm text-base text-on-surface placeholder:text-on-surface-variant/40"
                          id="company-url"
                          placeholder="company.com or careers page"
                          type="text"
                          inputMode="url"
                          autoComplete="url"
                          value={url}
                          aria-invalid={errors.url ? true : undefined}
                          onChange={(e) => {
                            setUrl(e.target.value);
                            saveDraft({ url: e.target.value });
                            if (errors.url) setErrors((x) => ({ ...x, url: validateUrl(e.target.value) }));
                          }}
                          onBlur={() => setErrors((x) => ({ ...x, url: validateUrl(url) }))}
                        />
                      </div>
                      <div className="flex items-center gap-2 mt-3 text-on-surface-variant">
                        <span className="w-1.5 h-1.5 rounded-full bg-lime"></span>
                        <span className="font-label-caps text-label-caps text-on-surface-variant">Deep scan: culture, tech stack &amp; glassdoor whispers</span>
                      </div>
                    </div>
                  </div>
                  <Helper icon="travel_explore" tone="text-lime-fg" text="We'll dig up everything. Legally." error={errors.url} />
                </div>
              </section>
              {/* 3. DELIVERABLE PREVIEW STUBS */}
<section className="relative z-10 w-full mb-space-xl">
<div className="flex items-center justify-between mb-space-md">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-gold-fg icon-md">receipt_long</span>
<h3 className="font-label-caps text-label-caps text-on-surface-variant tracking-caps uppercase">
          WHAT GETS PRINTED IN THE PAPARAZZI PRESS:
        </h3>
</div>
<span className="font-label-caps text-label-caps text-gold-fg bg-gold/10 px-2 py-1 rounded">5 BOX OFFICE RELEASES</span>
</div>
{/* 5 Horizontal Cinema Ticket Stubs */}
<div className="grid grid-cols-2 md:grid-cols-5 gap-space-md">
{/* STUB 1: Tailored Résumé */}
<div className="relative bg-paper text-ink-fg rounded-lg p-space-md flex flex-col justify-between overflow-hidden shadow-lg transform hover:-translate-y-1 transition-transform">
{/* Punch Hole Notch */}
<div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-ink"></div>
<div className="pt-2">
<div className="flex items-center justify-between mb-2">
<span className="font-label-caps text-label-caps text-pink-deep-fg font-bold">STUB #01</span>
<span className="material-symbols-outlined text-ink-fg icon-sm">description</span>
</div>
<p className="font-headline-md text-headline-md text-ink-fg leading-tight uppercase mb-1">TAILORED RÉSUMÉ</p>
<p className="font-body-sm text-body-sm text-ink-fg/70">ATS-bulletproof &amp; punchy</p>
</div>
{/* Barcode Graphic */}
<div className="mt-space-md pt-space-xs flex items-center justify-between opacity-80">
<svg className="h-6 w-24 text-ink-fg" fill="currentColor" viewBox="0 0 100 24">
<rect height="24" width="3" x="0" y="0"></rect>
<rect height="24" width="2" x="5" y="0"></rect>
<rect height="24" width="4" x="9" y="0"></rect>
<rect height="24" width="1" x="15" y="0"></rect>
<rect height="24" width="5" x="18" y="0"></rect>
<rect height="24" width="2" x="25" y="0"></rect>
<rect height="24" width="3" x="29" y="0"></rect>
<rect height="24" width="1" x="34" y="0"></rect>
<rect height="24" width="6" x="37" y="0"></rect>
<rect height="24" width="2" x="45" y="0"></rect>
<rect height="24" width="4" x="49" y="0"></rect>
<rect height="24" width="1" x="55" y="0"></rect>
<rect height="24" width="3" x="58" y="0"></rect>
<rect height="24" width="5" x="63" y="0"></rect>
<rect height="24" width="2" x="70" y="0"></rect>
<rect height="24" width="4" x="74" y="0"></rect>
<rect height="24" width="1" x="80" y="0"></rect>
<rect height="24" width="3" x="83" y="0"></rect>
<rect height="24" width="5" x="88" y="0"></rect>
<rect height="24" width="2" x="95" y="0"></rect>
</svg>
<span className="font-label-caps text-xs font-bold text-ink-fg">ADMIT 1</span>
</div>
</div>
{/* STUB 2: Company Brief */}
<div className="relative bg-paper text-ink-fg rounded-lg p-space-md flex flex-col justify-between overflow-hidden shadow-lg transform hover:-translate-y-1 transition-transform">
<div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-ink"></div>
<div className="pt-2">
<div className="flex items-center justify-between mb-2">
<span className="font-label-caps text-label-caps text-violet-deep-fg font-bold">STUB #02</span>
<span className="material-symbols-outlined text-ink-fg icon-sm">domain</span>
</div>
<p className="font-headline-md text-headline-md text-ink-fg leading-tight uppercase mb-1">COMPANY BRIEF</p>
<p className="font-body-sm text-body-sm text-ink-fg/70">Exec secrets &amp; real vibes</p>
</div>
<div className="mt-space-md pt-space-xs flex items-center justify-between opacity-80">
<svg className="h-6 w-24 text-ink-fg" fill="currentColor" viewBox="0 0 100 24">
<rect height="24" width="2" x="0" y="0"></rect>
<rect height="24" width="4" x="4" y="0"></rect>
<rect height="24" width="1" x="10" y="0"></rect>
<rect height="24" width="5" x="13" y="0"></rect>
<rect height="24" width="2" x="20" y="0"></rect>
<rect height="24" width="3" x="24" y="0"></rect>
<rect height="24" width="4" x="30" y="0"></rect>
<rect height="24" width="2" x="36" y="0"></rect>
<rect height="24" width="5" x="40" y="0"></rect>
<rect height="24" width="1" x="47" y="0"></rect>
<rect height="24" width="4" x="50" y="0"></rect>
<rect height="24" width="2" x="56" y="0"></rect>
<rect height="24" width="3" x="60" y="0"></rect>
<rect height="24" width="5" x="65" y="0"></rect>
<rect height="24" width="1" x="72" y="0"></rect>
<rect height="24" width="4" x="75" y="0"></rect>
<rect height="24" width="2" x="81" y="0"></rect>
<rect height="24" width="5" x="85" y="0"></rect>
<rect height="24" width="2" x="92" y="0"></rect>
</svg>
<span className="font-label-caps text-xs font-bold text-ink-fg">VIP PASS</span>
</div>
</div>
{/* STUB 3: Likely Questions */}
<div className="relative bg-paper text-ink-fg rounded-lg p-space-md flex flex-col justify-between overflow-hidden shadow-lg transform hover:-translate-y-1 transition-transform">
<div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-ink"></div>
<div className="pt-2">
<div className="flex items-center justify-between mb-2">
<span className="font-label-caps text-label-caps text-sky-deep-fg font-bold">STUB #03</span>
<span className="material-symbols-outlined text-ink-fg icon-sm">live_help</span>
</div>
<p className="font-headline-md text-headline-md text-ink-fg leading-tight uppercase mb-1">LIKELY QUESTIONS</p>
<p className="font-body-sm text-body-sm text-ink-fg/70">Curveballs mapped out</p>
</div>
<div className="mt-space-md pt-space-xs flex items-center justify-between opacity-80">
<svg className="h-6 w-24 text-ink-fg" fill="currentColor" viewBox="0 0 100 24">
<rect height="24" width="5" x="0" y="0"></rect>
<rect height="24" width="2" x="7" y="0"></rect>
<rect height="24" width="3" x="11" y="0"></rect>
<rect height="24" width="1" x="16" y="0"></rect>
<rect height="24" width="4" x="19" y="0"></rect>
<rect height="24" width="3" x="25" y="0"></rect>
<rect height="24" width="1" x="30" y="0"></rect>
<rect height="24" width="5" x="33" y="0"></rect>
<rect height="24" width="2" x="40" y="0"></rect>
<rect height="24" width="4" x="44" y="0"></rect>
<rect height="24" width="1" x="50" y="0"></rect>
<rect height="24" width="5" x="53" y="0"></rect>
<rect height="24" width="2" x="60" y="0"></rect>
<rect height="24" width="3" x="64" y="0"></rect>
<rect height="24" width="5" x="69" y="0"></rect>
<rect height="24" width="2" x="76" y="0"></rect>
<rect height="24" width="4" x="80" y="0"></rect>
<rect height="24" width="1" x="86" y="0"></rect>
<rect height="24" width="4" x="89" y="0"></rect>
</svg>
<span className="font-label-caps text-xs font-bold text-ink-fg">Q&amp;A LEAK</span>
</div>
</div>
{/* STUB 4: 2 Mock Interviews */}
<div className="relative bg-paper text-ink-fg rounded-lg p-space-md flex flex-col justify-between overflow-hidden shadow-lg transform hover:-translate-y-1 transition-transform">
<div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-ink"></div>
<div className="pt-2">
<div className="flex items-center justify-between mb-2">
<span className="font-label-caps text-label-caps text-orange-deep-fg font-bold">STUB #04</span>
<span className="material-symbols-outlined text-ink-fg icon-sm">record_voice_over</span>
</div>
<p className="font-headline-md text-headline-md text-ink-fg leading-tight uppercase mb-1">2 MOCK ROUNDS</p>
<p className="font-body-sm text-body-sm text-ink-fg/70">Full rehearsal studio</p>
</div>
<div className="mt-space-md pt-space-xs flex items-center justify-between opacity-80">
<svg className="h-6 w-24 text-ink-fg" fill="currentColor" viewBox="0 0 100 24">
<rect height="24" width="3" x="0" y="0"></rect>
<rect height="24" width="2" x="5" y="0"></rect>
<rect height="24" width="4" x="9" y="0"></rect>
<rect height="24" width="2" x="15" y="0"></rect>
<rect height="24" width="5" x="19" y="0"></rect>
<rect height="24" width="1" x="26" y="0"></rect>
<rect height="24" width="3" x="29" y="0"></rect>
<rect height="24" width="5" x="34" y="0"></rect>
<rect height="24" width="2" x="41" y="0"></rect>
<rect height="24" width="3" x="45" y="0"></rect>
<rect height="24" width="2" x="50" y="0"></rect>
<rect height="24" width="5" x="54" y="0"></rect>
<rect height="24" width="1" x="61" y="0"></rect>
<rect height="24" width="4" x="64" y="0"></rect>
<rect height="24" width="3" x="70" y="0"></rect>
<rect height="24" width="2" x="75" y="0"></rect>
<rect height="24" width="5" x="79" y="0"></rect>
<rect height="24" width="2" x="86" y="0"></rect>
</svg>
<span className="font-label-caps text-xs font-bold text-ink-fg">TAKE 1 &amp; 2</span>
</div>
</div>
{/* STUB 5: Scorecard + Fixes */}
<div className="relative bg-paper text-ink-fg rounded-lg p-space-md flex flex-col justify-between overflow-hidden shadow-lg transform hover:-translate-y-1 transition-transform col-span-2 md:col-span-1">
<div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-ink"></div>
<div className="pt-2">
<div className="flex items-center justify-between mb-2">
<span className="font-label-caps text-label-caps text-lime-deep-fg font-bold">STUB #05</span>
<span className="material-symbols-outlined text-ink-fg icon-sm">grade</span>
</div>
<p className="font-headline-md text-headline-md text-ink-fg leading-tight uppercase mb-1">SCORECARD + FIXES</p>
<p className="font-body-sm text-body-sm text-ink-fg/70">Unvarnished critic review</p>
</div>
<div className="mt-space-md pt-space-xs flex items-center justify-between opacity-80">
<svg className="h-6 w-24 text-ink-fg" fill="currentColor" viewBox="0 0 100 24">
<rect height="24" width="4" x="0" y="0"></rect>
<rect height="24" width="2" x="6" y="0"></rect>
<rect height="24" width="5" x="10" y="0"></rect>
<rect height="24" width="1" x="17" y="0"></rect>
<rect height="24" width="4" x="20" y="0"></rect>
<rect height="24" width="2" x="26" y="0"></rect>
<rect height="24" width="3" x="30" y="0"></rect>
<rect height="24" width="5" x="35" y="0"></rect>
<rect height="24" width="1" x="42" y="0"></rect>
<rect height="24" width="4" x="45" y="0"></rect>
<rect height="24" width="3" x="51" y="0"></rect>
<rect height="24" width="2" x="56" y="0"></rect>
<rect height="24" width="5" x="60" y="0"></rect>
<rect height="24" width="2" x="67" y="0"></rect>
<rect height="24" width="4" x="71" y="0"></rect>
<rect height="24" width="1" x="77" y="0"></rect>
<rect height="24" width="5" x="80" y="0"></rect>
<rect height="24" width="2" x="87" y="0"></rect>
</svg>
<span className="font-label-caps text-xs font-bold text-ink-fg">FINAL CUT</span>
</div>
</div>
</div>
</section>
              {/* 4. PRIMARY CTA & CAMERA-FLASH BURST INTERACTION */}
              <section className="relative z-10 flex flex-col items-center text-center mt-space-sm mb-space-lg">
                <div className="relative w-full max-w-xl group">
                  <div className="absolute -inset-1 bg-lime rounded-full opacity-40 blur-xl group-hover:opacity-80 transition duration-base" id="btn-glow"></div>
                  <button
                    className="relative w-full h-control-lg px-6 rounded-full bg-lime text-ink-fg font-headline-md text-xl tracking-wide uppercase flex items-center justify-center gap-space-sm shadow-[0px_6px_0px_var(--c-shadow)] active:translate-y-1 active:shadow-[0px_2px_0px_var(--c-shadow)] hover:scale-[1.01] transition-all overflow-hidden select-none"
                    id="cta-shoot"
                    type="submit"
                    disabled={!restored || submitting}
                    aria-busy={submitting}
                    onMouseEnter={() => flashBurst(false)}
                  >
                    <span className="material-symbols-outlined text-[28px] font-bold">flash_on</span>
                    <span>START THE SHOOT</span>
                    <span className={`material-symbols-outlined text-[28px] font-bold${submitting ? " animate-spin" : ""}`}>
                      {submitting ? "progress_activity" : "arrow_forward"}
                    </span>
                  </button>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mt-space-md">Takes 2 minutes. Faster than your last notice period.</p>
                <div className="mt-space-lg px-space-md py-2 rounded bg-card-dark flex items-center gap-2">
                  <span className="font-label-caps text-label-caps bg-gold text-ink-fg px-2 py-1 rounded font-bold uppercase">OFFICIAL CUT</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">No real recruiters harmed. 100% focused career arsenal.</span>
                </div>
              </section>
            </form>
          </div>
        </div>
        <StitchFooter />
      </main>
    </div>
  );
}
