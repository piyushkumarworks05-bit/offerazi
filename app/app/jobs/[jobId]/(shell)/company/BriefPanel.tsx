"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { briefCompany, changeCompanyUrl } from "@/app/actions/company";
import { StitchFieldError } from "@/components/stitch/StitchFieldError";

const STAGES = ["Opening their website", "Reading the About and Careers pages", "Pulling out facts with sources", "Writing your talking points and quiz"];

function urlError(v: string) {
  const t = v.trim();
  if (!t) return "Add the company's website, like acme.com.";
  if (!/^(https?:\/\/)?[^\s/.]+\.[^\s]+$/i.test(t)) return "That doesn't look like a website address. Try something like acme.com.";
  return null;
}

/** Shown until the brief exists: start it, watch progress, or recover (including a wrong website). */
export function BriefPanel({ jobId, company, url, status, error }: { jobId: string; company: string; url: string; status: "pending" | "running" | "failed"; error: string | null }) {
  const router = useRouter();
  const [running, setRunning] = useState(status === "running");
  const [message, setMessage] = useState<string | null>(status === "running" ? null : error);
  const [seconds, setSeconds] = useState(0);
  const [editing, setEditing] = useState(status === "failed");
  const [site, setSite] = useState(url);
  const [siteErr, setSiteErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);

  const execute = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    void briefCompany(jobId, { again: true }).then((res) => {
      busy.current = false;
      if (res.ok) {
        router.refresh();
        return;
      }
      setRunning(false);
      setMessage(res.message);
      if (res.reason === "site") setEditing(true);
    });
  }, [jobId, router]);

  function run() {
    if (busy.current) return;
    setRunning(true);
    setMessage(null);
    setSeconds(0);
    execute();
  }

  async function saveAndRun(e: React.FormEvent) {
    e.preventDefault();
    if (saving || busy.current) return;
    const err = urlError(site);
    setSiteErr(err);
    if (err) return;
    setSaving(true);
    const res = await changeCompanyUrl(jobId, site);
    setSaving(false);
    if (!res.ok) {
      setSiteErr(res.message);
      return;
    }
    setEditing(false);
    run();
  }

  // A run that started elsewhere (e.g. onboarding in another tab) is picked up and waited for.
  useEffect(() => {
    if (status === "running") execute();
  }, [status, execute]);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor(seconds / 10))];
  const lime =
    "flex items-center gap-2 bg-lime hover:bg-lime/90 text-ink-fg font-body-md text-body-md font-extrabold px-6 h-control-md rounded-full shadow-[0_4px_0_0_var(--c-shadow)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";
  const shown = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  /* Same dark ticket-card classes as the resume edit-suite panel. */
  return (
    <section aria-labelledby="brief-panel" data-testid="brief-panel" className="bg-surface-container-lowest text-primary-fg rounded-2xl p-6 border-2 border-primary-edge/30 shadow-[0_6px_0_0_var(--c-shadow)] relative overflow-hidden mb-space-xl">
      <div aria-hidden className="absolute -left-3 top-[58px] w-6 h-6 rounded-full bg-ink border-r-2 border-primary-edge/30 z-20"></div>
      <div aria-hidden className="absolute -right-3 top-[58px] w-6 h-6 rounded-full bg-ink border-l-2 border-primary-edge/30 z-20"></div>
      <div className="pb-3 mb-4 border-b-2 border-dashed border-primary-edge/20 flex items-center justify-between flex-wrap gap-2">
        <span className="font-label-caps text-xs uppercase tracking-caps text-outline font-mono">STUB #02 // RESEARCH DESK</span>
        <span className="font-label-caps text-xs bg-lime text-ink-fg px-2 py-1 rounded font-extrabold uppercase tracking-caps shadow-[0_1px_0_0_var(--c-shadow)]">
          {running ? "ROLLING" : message ? "RETAKE" : "READY"}
        </span>
      </div>

      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="brief-panel" className="flex items-center gap-2 font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            <span aria-hidden className="material-symbols-outlined text-gold-fg animate-spin motion-reduce:animate-none">progress_activity</span> Digging up the intel
          </h2>
          <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
            {stage}… <span className="font-label-caps text-xs text-outline">{seconds}s</span>
          </p>
          <p className="mt-1 font-body-sm text-body-sm text-outline">Usually under a minute. Every fact will link to the page it came from.</p>
          <div aria-hidden className="mt-6 w-full h-2 bg-surface-container-highest rounded-full overflow-hidden border border-border-dark/60 p-[1px]">
            <div className="h-full bg-lime rounded-full shadow-[0_0_8px_var(--c-lime)] transition-all duration-1000" style={{ width: `${Math.min(92, 8 + seconds * 1.4)}%` }}></div>
          </div>
        </div>
      ) : (
        <div>
          <h2 id="brief-panel" className="flex items-center gap-2 font-headline-md text-headline-md tracking-tight uppercase leading-none text-primary-fg">
            {message && <span aria-hidden className="material-symbols-outlined text-pink-fg">travel_explore</span>}
            {message ? "Cut! We couldn't finish the brief" : `Ready to research ${company}`}
          </h2>
          {message ? (
            <p className="mt-3 font-body-md text-body-md text-on-surface-variant" role="alert">
              {message}
            </p>
          ) : (
            <p className="mt-3 font-body-md text-body-md text-on-surface-variant">
              We&apos;ll read {shown ? <strong className="text-primary-fg">{shown}</strong> : "their website"} and write a brief where every fact links to its source. Anything we can&apos;t verify, we say so.
            </p>
          )}

          {editing ? (
            <form onSubmit={(e) => void saveAndRun(e)} noValidate className="mt-6 flex flex-col gap-2 max-w-xl">
              <label htmlFor="company-site" className="font-label-caps text-label-caps uppercase text-on-surface">
                {company}&apos;s website
              </label>
              <input
                id="company-site"
                type="url"
                inputMode="url"
                autoComplete="url"
                value={site}
                onChange={(e) => {
                  setSite(e.target.value);
                  if (siteErr) setSiteErr(null);
                }}
                onBlur={() => setSiteErr(urlError(site))}
                aria-invalid={!!siteErr}
                aria-describedby={siteErr ? "company-site-err" : "company-site-help"}
                placeholder="acme.com"
                className="w-full bg-ink text-primary-fg placeholder-outline font-body-md text-body-md px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime transition-all border border-border-dark"
              />
              {siteErr ? (
                <StitchFieldError id="company-site-err" msg={siteErr} />
              ) : (
                <p id="company-site-help" className="font-body-sm text-body-sm text-outline">
                  Their own site, not a job board like LinkedIn or Naukri.
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={saving} aria-busy={saving || undefined} className={lime}>
                  <span aria-hidden className="material-symbols-outlined icon-md font-bold">{saving ? "progress_activity" : "travel_explore"}</span>
                  <span>Save and read it</span>
                </button>
                {message && (
                  <button type="button" onClick={run} className="tap-target font-body-sm text-body-sm text-on-surface-variant underline hover:text-primary-fg cursor-pointer">
                    Try the same address again
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button type="button" onClick={run} className={lime}>
                <span aria-hidden className="material-symbols-outlined icon-md font-bold">{message ? "refresh" : "travel_explore"}</span>
                <span>{message ? "Try again" : "Research the company"}</span>
              </button>
              <button type="button" onClick={() => setEditing(true)} className="tap-target font-body-sm text-body-sm text-on-surface-variant underline hover:text-primary-fg cursor-pointer">
                Wrong website? Change it
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
