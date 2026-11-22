"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Input, Textarea } from "@/components/ui/Input";
import { Sticker } from "@/components/ui/Sticker";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { loadDraft, loadDraftFile, saveDraft, saveDraftFile } from "@/lib/draft";
import { createJobFromDraft } from "@/lib/jobs-client";
import { createClient } from "@/lib/supabase/client";
import { JD_MIN_CHARS, formatBytes, normaliseUrl, validateCv, validateJd, validateUrl } from "@/lib/validation";

const STUBS = [
  { icon: "description", title: "Tailored résumé", sub: "ATS-friendly & punchy", tag: "ADMIT 1" },
  { icon: "domain", title: "Company brief", sub: "Cited facts & real vibes", tag: "VIP PASS" },
  { icon: "live_help", title: "Likely questions", sub: "Curveballs mapped out", tag: "THE SCRIPT" },
  { icon: "record_voice_over", title: "2 mock rounds", sub: "Full rehearsal studio", tag: "TAKE 1 & 2" },
  { icon: "grade", title: "Scorecard + fixes", sub: "Unvarnished critic review", tag: "FINAL CUT" },
];

type Errors = { cv?: string | null; jd?: string | null; url?: string | null };

export function StartForm({ userId }: { userId: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [url, setUrl] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [dragging, setDragging] = useState(false);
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

  function pickFile(f: File | null) {
    if (!f) return;
    const err = validateCv(f);
    setErrors((e) => ({ ...e, cv: err }));
    if (err) return;
    setFile(f);
    saveDraft({ cvName: f.name, cvSize: f.size });
    void saveDraftFile(f);
  }

  function removeFile() {
    setFile(null);
    saveDraft({ cvName: null, cvSize: null });
    void saveDraftFile(null);
    if (fileInput.current) fileInput.current.value = "";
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
    setSubmitting(true);
    const clean = normaliseUrl(url)!;
    setUrl(clean);
    saveDraft({ jd, url: clean, cvName: file!.name, cvSize: file!.size });
    await saveDraftFile(file);

    if (!userId) {
      // Keep the button busy until the signup page opens.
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

  const jdLen = jd.trim().length;

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col items-center text-center">
        <Chip tone="dark">Step 1 of 2 · Your job</Chip>
        <div className="relative mt-4">
          <h1 className="font-display text-6xl leading-none text-fg-strong uppercase sm:text-8xl">Casting call: you.</h1>
          <Sticker tone="pink" rotate={6} className="mt-3 sm:absolute sm:-top-6 sm:-right-10 sm:mt-0">
            📸 Paparazzi on standby
          </Sticker>
        </div>
        <p className="mt-4 text-lg">Three inputs. One job. We handle the drama.</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {/* 01 CV */}
        <section className="flex flex-col rounded-card border-2 border-black bg-card p-6 shadow-[var(--shadow-pop-lg)]" aria-labelledby="cv-title">
          <div className="flex items-center justify-between">
            <span className="grid size-10 place-items-center rounded-md border-2 border-black bg-pink font-display text-xl text-on-accent">01</span>
            <Chip tone="dark">Actor&apos;s profile</Chip>
          </div>
          <h2 id="cv-title" className="mt-4 font-display text-3xl text-fg-strong uppercase">
            Your CV
          </h2>
          <p className="text-sm text-muted">Upload the master script of your life.</p>

          {file ? (
            <div className="mt-5 flex items-center gap-3 rounded-field border-2 border-lime bg-card-2 p-4">
              <Icon name="task" className="text-3xl text-lime" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-fg-strong" data-testid="cv-name">
                  {file.name}
                </p>
                <p className="text-xs text-muted">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="grid size-9 place-items-center rounded-md text-muted hover:bg-card-3 hover:text-fg"
                aria-label={`Remove ${file.name}`}
              >
                <Icon name="delete" />
              </button>
            </div>
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer.files?.[0] ?? null);
              }}
              className={cn(
                "mt-5 flex flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-field border-2 border-dashed p-6 text-center transition-colors focus-within:border-sky",
                dragging ? "border-lime bg-lime/10" : errors.cv ? "border-danger" : "border-line hover:border-muted",
              )}
            >
              <Icon name="movie_filter" className="text-4xl text-pink" />
              <span className="font-mono text-xs font-bold uppercase">PDF or DOCX, up to 5 MB</span>
              <span className="text-sm text-muted">Drag and drop file here</span>
              <span className="mt-2 rounded-md border-2 border-black bg-paper px-3 py-1.5 text-xs font-bold text-on-paper uppercase">Browse files</span>
              <input
                ref={fileInput}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only"
                aria-label="Upload your CV (PDF or DOCX, up to 5 MB)"
                aria-invalid={errors.cv ? true : undefined}
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />
            </label>
          )}
          {errors.cv ? (
            <p role="alert" className="mt-2 flex gap-1 text-xs font-semibold text-danger">
              <Icon name="error" className="text-[14px]" /> {errors.cv}
            </p>
          ) : (
            <p className="mt-3 flex items-center gap-1 text-xs text-muted">
              <Icon name="verified" className="text-lime" /> Upload it. We&apos;ve seen worse. Probably.
            </p>
          )}
        </section>

        {/* 02 JD */}
        <section className="flex flex-col rounded-card border-2 border-black bg-card p-6 shadow-[var(--shadow-pop-lg)]" aria-labelledby="jd-title">
          <div className="flex items-center justify-between">
            <span className="grid size-10 place-items-center rounded-md border-2 border-black bg-sky font-display text-xl text-on-accent">02</span>
            <button
              type="button"
              onClick={pasteJd}
              className="inline-flex items-center gap-1 rounded-chip border border-line bg-card-2 px-2 py-1 font-mono text-[11px] font-bold uppercase hover:border-sky"
            >
              <Icon name="content_paste" className="text-[14px]" /> Paste clipboard
            </button>
          </div>
          <h2 id="jd-title" className="mt-4 font-display text-3xl text-fg-strong uppercase">
            Job description
          </h2>
          <p className="mb-4 text-sm text-muted">Paste what they claim they are looking for.</p>
          <Textarea
            label="Raw role specs"
            value={jd}
            onChange={(e) => {
              setJd(e.target.value);
              saveDraft({ jd: e.target.value });
              if (errors.jd) setErrors((x) => ({ ...x, jd: validateJd(e.target.value) }));
            }}
            onBlur={() => setErrors((x) => ({ ...x, jd: validateJd(jd) }))}
            error={errors.jd}
            hint="Every requirement, buzzword, and unreasonable expectation."
            placeholder="Paste the full job description here…"
            className="min-h-56"
            labelRight={
              <span
                className={cn("font-mono text-[11px] font-bold", jdLen >= JD_MIN_CHARS ? "text-lime" : "text-muted")}
                aria-live="polite"
              >
                {jdLen} / {JD_MIN_CHARS}+ chars
              </span>
            }
          />
        </section>

        {/* 03 URL */}
        <section className="flex flex-col rounded-card border-2 border-black bg-card p-6 shadow-[var(--shadow-pop-lg)]" aria-labelledby="url-title">
          <div className="flex items-center justify-between">
            <span className="grid size-10 place-items-center rounded-md border-2 border-black bg-lime font-display text-xl text-on-accent">03</span>
            <Chip tone="dark">Intelligence</Chip>
          </div>
          <h2 id="url-title" className="mt-4 font-display text-3xl text-fg-strong uppercase">
            Company website
          </h2>
          <p className="mb-4 text-sm text-muted">Where our sleuths go to gather the facts.</p>
          <Input
            label="Target URL"
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder="paisalabs.in"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              saveDraft({ url: e.target.value });
              if (errors.url) setErrors((x) => ({ ...x, url: validateUrl(e.target.value) }));
            }}
            onBlur={() => setErrors((x) => ({ ...x, url: validateUrl(url) }))}
            error={errors.url}
            hint="We read their own site: product, team, culture and news."
          />
          <p className="mt-auto flex items-center gap-1 pt-6 text-xs text-muted">
            <Icon name="travel_explore" className="text-lime" /> We&apos;ll dig up everything. Legally, with sources.
          </p>
        </section>
      </div>

      {/* Stubs */}
      <div className="mt-12">
        <p className="flex items-center gap-2 font-mono text-xs font-bold text-muted">
          <Icon name="receipt_long" /> WHAT GETS PRINTED: <span className="text-lime">5 BOX OFFICE RELEASES</span>
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {STUBS.map((s, i) => (
            <li key={s.title} className="ticket-notch-x rounded-card bg-paper p-4 text-on-paper">
              <p className="font-mono text-[10px] font-bold text-on-paper-muted">STUB #0{i + 1}</p>
              <Icon name={s.icon} className="mt-2 text-2xl" />
              <p className="mt-1 font-display text-lg leading-tight uppercase">{s.title}</p>
              <p className="text-xs text-on-paper-muted">{s.sub}</p>
              <p className="mt-2 font-mono text-[10px] font-bold">{s.tag}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-12 flex flex-col items-center gap-3 text-center">
        <Button type="submit" size="lg" icon="flash_on" iconRight="arrow_forward" loading={submitting} disabled={!restored} className="shadow-[var(--shadow-glow)]">
          Start the shoot
        </Button>
        <p className="text-sm text-muted">Takes 2 minutes. Faster than your last notice period.</p>
      </div>
    </form>
  );
}
