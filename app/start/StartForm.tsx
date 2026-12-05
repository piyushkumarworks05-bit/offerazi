"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Input, Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { loadDraft, loadDraftFile, saveDraft, saveDraftFile } from "@/lib/draft";
import { createJobFromDraft } from "@/lib/jobs-client";
import { createClient } from "@/lib/supabase/client";
import { JD_MIN_CHARS, normaliseUrl, validateCv, validateJd, validateUrl } from "@/lib/validation";

type Errors = { cv?: string | null; jd?: string | null; url?: string | null };

/** Upload: CV, job description and company website, saved as a draft until the job is created. */
export function StartForm({ userId }: { userId: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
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
      toast("A few things need fixing. Check the fields marked in red.", "error");
      return;
    }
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

  const [dragging, setDragging] = useState(false);
  const jdReady = jd.trim().length >= JD_MIN_CHARS;

  return (
    <PublicPage signedIn={!!userId} current="start">
      <form noValidate onSubmit={onSubmit} className="mx-auto flex w-full max-w-content flex-1 flex-col px-page py-8 sm:py-12">
        <header className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold text-muted">{userId ? "Add a job" : "Step 1 of 2 · Your job"}</p>
          <h1 className="mt-2 font-display text-h1 text-balance text-fg-strong uppercase">Casting call: you.</h1>
          <p className="mt-3 text-body-l text-pretty text-fg">Add your CV, the job description and the company&apos;s website. We build your prep from these three.</p>
        </header>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
            <Card as="section" aria-labelledby="cv-title">
              <h2 id="cv-title" className="text-h3 font-semibold text-fg-strong">
                Your CV
              </h2>
              <p className="mt-1 text-sm text-muted">We only use what&apos;s in it. Nothing is made up.</p>
              <div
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
                  "mt-4 flex flex-wrap items-center gap-4 rounded-field border border-dashed p-4 transition-colors",
                  errors.cv ? "border-danger" : dragging ? "border-action bg-card-2" : "border-line",
                )}
              >
                <Icon name={file ? "description" : "upload_file"} className={cn("icon-lg", file ? "text-good-fg" : "text-muted")} />
                <div className="min-w-0 flex-1">
                  <p data-testid="cv-name" id="file-status" className="truncate font-semibold text-fg-strong" title={file?.name}>
                    {file ? file.name : "Drop your CV here"}
                  </p>
                  <p className="text-sm text-muted">{file ? `${Math.max(1, Math.round(file.size / 1024))} KB · Ready` : "PDF or DOCX, up to 5 MB"}</p>
                </div>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  aria-label="Upload your CV (PDF or DOCX, up to 5 MB)"
                  onChange={(e) => {
                    pickFile(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                />
                <Button variant="secondary" size="sm" icon="folder_open" onClick={() => fileInput.current?.click()}>
                  {file ? "Change file" : "Browse files"}
                </Button>
              </div>
              {errors.cv && (
                <p role="alert" className="mt-2 flex items-start gap-1.5 text-sm text-danger">
                  <Icon name="error" className="mt-px icon-sm" />
                  {errors.cv}
                </p>
              )}
            </Card>

            <Card as="section" aria-labelledby="site-title">
              <h2 id="site-title" className="sr-only">
                Company
              </h2>
              <Input
                label="Company website"
                hint="The company's site or the job post link. We read it to brief you on the company."
                placeholder="paisalabs.in"
                type="text"
                inputMode="url"
                autoComplete="url"
                value={url}
                error={errors.url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  saveDraft({ url: e.target.value });
                  if (errors.url) setErrors((x) => ({ ...x, url: validateUrl(e.target.value) }));
                }}
                onBlur={() => setErrors((x) => ({ ...x, url: validateUrl(url) }))}
              />
            </Card>
          </div>

          <Card as="section" aria-labelledby="jd-title" className="flex min-w-0 flex-col">
            <h2 id="jd-title" className="sr-only">
              Job
            </h2>
            <Textarea
              label="Job description"
              placeholder="Paste the full job description: the role, what you'd do, and what they're looking for."
              value={jd}
              error={errors.jd}
              wrapperClassName="flex-1"
              className="min-h-48 lg:min-h-0 lg:flex-1"
              hint={
                <span className="flex flex-wrap justify-between gap-x-4">
                  <span>At least {JD_MIN_CHARS} characters.</span>
                  <span id="char-counter" aria-live="polite" className={cn("tabular-nums", jdReady && "text-good-fg")}>
                    {jd.length.toLocaleString("en-IN")} characters
                  </span>
                </span>
              }
              labelRight={
                <Button variant="ghost" size="sm" icon="content_paste" onClick={() => void pasteJd()}>
                  Paste
                </Button>
              }
              onChange={(e) => {
                setJd(e.target.value);
                saveDraft({ jd: e.target.value });
                if (errors.jd) setErrors((x) => ({ ...x, jd: validateJd(e.target.value) }));
              }}
              onBlur={() => setErrors((x) => ({ ...x, jd: validateJd(jd) }))}
            />
          </Card>
        </div>

        <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
          {!userId && <p className="text-center text-sm text-muted sm:text-right">Next: create your account. It takes a minute.</p>}
          <Button id="cta-shoot" type="submit" size="lg" iconRight="arrow_forward" loading={submitting} disabled={!restored} className="sm:min-w-48">
            Continue
          </Button>
        </div>
      </form>
    </PublicPage>
  );
}
