"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { briefCompany, changeCompanyUrl } from "@/app/actions/company";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";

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
  const shown = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  return (
    <Card as="section" aria-labelledby="brief-panel" data-testid="brief-panel" pad="lg" className="max-w-[720px]">
      {running ? (
        <div role="status" aria-live="polite">
          <h2 id="brief-panel" className="flex items-center gap-2 text-h2 text-fg-strong">
            <Icon name="progress_activity" className="icon-md animate-spin text-muted motion-reduce:animate-none" /> Researching {company}
          </h2>
          <p className="mt-3 text-body-l text-fg">
            {stage}… <span className="text-caption text-muted tabular-nums">{seconds}s</span>
          </p>
          <p className="mt-1 text-body text-muted">Usually under a minute. Every fact will link to the page it came from.</p>
          <div aria-hidden className="mt-6 h-2 w-full overflow-hidden rounded-full bg-card-3">
            <div className="h-full rounded-full bg-action transition-[width] duration-1000 ease-linear" style={{ width: `${Math.min(92, 8 + seconds * 1.4)}%` }} />
          </div>
        </div>
      ) : (
        <div>
          <h2 id="brief-panel" className="text-h2 text-fg-strong">
            {message ? "We couldn't finish the brief" : `Ready to research ${company}`}
          </h2>
          {message ? (
            <p className="mt-3 text-body-l text-danger" role="alert">
              {message}
            </p>
          ) : (
            <p className="mt-3 max-w-[560px] text-body-l text-fg">
              We&apos;ll read {shown ? <strong className="font-semibold text-fg-strong">{shown}</strong> : "their website"} and write a brief where every fact links to its source. Anything we can&apos;t verify, we say so.
            </p>
          )}

          {editing ? (
            <form onSubmit={(e) => void saveAndRun(e)} noValidate className="mt-6 flex max-w-xl flex-col gap-4">
              <Input
                label={`${company}'s website`}
                type="url"
                inputMode="url"
                autoComplete="url"
                value={site}
                onChange={(e) => {
                  setSite(e.target.value);
                  if (siteErr) setSiteErr(null);
                }}
                onBlur={() => setSiteErr(urlError(site))}
                error={siteErr}
                hint="Their own site, not a job board like LinkedIn or Naukri."
                placeholder="acme.com"
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" size="lg" icon="travel_explore" loading={saving}>
                  Save and read it
                </Button>
                {message && (
                  <Button type="button" variant="ghost" size="lg" onClick={run}>
                    Try the same address again
                  </Button>
                )}
              </div>
            </form>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={run} icon={message ? "refresh" : "travel_explore"}>
                {message ? "Try again" : "Research the company"}
              </Button>
              <Button variant="ghost" size="lg" onClick={() => setEditing(true)}>
                Wrong website? Change it
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
