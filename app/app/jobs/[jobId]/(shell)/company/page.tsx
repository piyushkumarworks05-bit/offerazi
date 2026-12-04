import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { StitchCopy } from "@/components/stitch/StitchCopy";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { readBrief, type Brief, type Fact, type Source } from "@/lib/company";
import { loadStep, stepTitle } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { stepHref } from "@/lib/steps";
import { BriefPanel } from "./BriefPanel";
import { PopQuiz } from "./PopQuiz";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Company brief") };
}

const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const monthYear = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/* ── Stitch 07 building blocks ── */

const ARTICLE = "text-ink-fg rounded-2xl p-6 sm:p-8 border-2 border-ink-edge shadow-[4px_4px_0_var(--c-shadow)] relative transition-all duration-fast hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] bg-primary paper-grain-overlay";
const ITEM = "p-4 bg-ink/5 rounded-xl border border-ink-edge/10";

function CardHead({ n, sticker, tone, title, right }: { n: string; sticker: string; tone: string; title: string; right: string }) {
  return (
    <div className="flex items-center justify-between mb-4 border-b border-ink-edge/10 pb-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`font-headline-md text-headline-md ${tone} px-3 py-1 rounded shadow-[0_2px_0_0_var(--c-shadow)] leading-none inline-flex items-center justify-center font-bold`}>{n}</span>
        <span className={`font-sticker-label text-sticker-label ${tone} px-3 py-1 rounded -rotate-1 uppercase shadow-[0_2px_0_0_var(--c-shadow)]`}>{sticker}</span>
        <span className="font-title-md text-title-md font-bold text-ink-fg ml-1">{title}</span>
      </div>
      <span className="font-label-caps text-label-caps text-ink-fg/70 uppercase font-bold tracking-caps">{right}</span>
    </div>
  );
}

function Missing({ text, icon = "warning" }: { text: string; icon?: string }) {
  return (
    <div className="p-3 bg-orange/15 rounded-xl border border-orange/30 flex items-center gap-3 text-ink-fg font-body-sm text-body-sm leading-relaxed mb-4">
      <span aria-hidden className="material-symbols-outlined text-orange-fg icon-md shrink-0">{icon}</span>
      <span className="font-medium">⚠️ {text}</span>
    </div>
  );
}

function SourceLink({ source, sources }: { source: string; sources: Source[] }) {
  const s = sources.find((x) => x.id === source);
  if (!s) return null;
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="tap-target font-label-caps text-xs text-ink-fg/60 hover:text-ink-fg underline-offset-2 hover:underline font-bold truncate max-w-[50%]" title={s.url}>
      SOURCE: {shortUrl(s.url).split("/").slice(1).join("/") || "HOME"}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function FactBox({ f, sources, icon, iconTone, label }: { f: Fact; sources: Source[]; icon: string; iconTone: string; label?: string }) {
  return (
    <div className={ITEM}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-label-caps text-xs uppercase font-bold text-ink-fg/60">{label ?? "FROM THEIR WEBSITE"}</span>
        <SourceLink source={f.source} sources={sources} />
      </div>
      <div className="flex items-start gap-3 font-body-md text-body-md text-ink-fg leading-relaxed">
        <span aria-hidden className={`material-symbols-outlined ${iconTone} icon-md shrink-0 mt-0.5`}>{icon}</span>
        <span>{f.text}</span>
      </div>
    </div>
  );
}

function CardFoot({ site, asOf, right }: { site: string; asOf: string; right: string }) {
  return (
    <div className="pt-2 border-t border-ink-edge/10 flex items-center justify-between gap-2 text-ink-fg/70 font-body-sm text-body-sm">
      <span className="flex items-center gap-1">
        <span aria-hidden className="material-symbols-outlined icon-sm">link</span>
        {site} · as of {asOf}
      </span>
      <span className="font-label-caps text-label-caps text-ink-fg/60 uppercase font-bold">{right}</span>
    </div>
  );
}

function Dossier({ brief, company, site, asOf }: { brief: Brief; company: string; site: string; asOf: string }) {
  const { sections: s, sources } = brief;
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  return (
    <div className="lg:col-span-8 flex flex-col gap-space-lg">
      {/* 1. THE PLOT */}
      <article
        className="bg-paper text-ink-fg rounded-2xl p-6 sm:p-8 relative border-2 border-ink-edge shadow-[4px_4px_0_var(--c-shadow)] overflow-hidden transition-all duration-fast hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] paper-grain-overlay dossier-card-tilt"
        style={{ backgroundImage: "radial-gradient(circle at 0px 50%, var(--c-surface) 14px, transparent 15px), radial-gradient(circle at 100% 50%, var(--c-surface) 14px, transparent 15px)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b-2 border-dashed border-ink-edge/20 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="font-headline-md text-headline-md bg-pink-deep text-primary-fg px-3 py-1 rounded shadow-[0_2px_0_0_var(--c-shadow)] leading-none inline-flex items-center justify-center font-bold">01</span>
              <span className="font-sticker-label text-sticker-label bg-pink-deep text-paper-fg px-3 py-1 rounded -rotate-2 uppercase shadow-[0_2px_0_0_var(--c-shadow)]">THE PLOT</span>
              <span className="font-title-md text-title-md font-bold text-ink-fg">SCENE 01 // WHAT THEY DO</span>
            </div>
            <div className="font-label-caps text-xs text-ink-fg/70 flex items-center gap-2 flex-wrap">
              <span>{plural(sources.length, "PAGE")} READ</span>
              <span>•</span>
              <span>PRODUCER: {company.toUpperCase()}</span>
            </div>
          </div>
          <div className="self-start sm:self-auto shrink-0">
            <div className="inline-flex items-center gap-1 border-2 border-pink text-pink-fg font-sticker-label text-sm tracking-caps uppercase px-3 py-1 rounded rotate-[4deg] bg-pink/10 shadow-[0_1px_0_0_var(--c-pink)]">
              <span aria-hidden className="material-symbols-outlined icon-sm">verified</span>
              <span>EVERY LINE CITED</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 my-2">
          {s.plot.facts.map((f, i) => (
            <FactBox key={i} f={f} sources={sources} icon={i === 0 ? "receipt_long" : "bolt"} iconTone={i === 0 ? "text-pink-fg" : "text-orange-fg"} label={`ITEM 0${i + 1} // ${i === 0 ? "THE HOOK" : "THE PLOT THICKENS"}`} />
          ))}
          {s.plot.metric && (
            <div className="p-4 bg-ink text-paper-fg rounded-xl shadow-[0_2px_0_0_var(--c-shadow)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span aria-hidden className="material-symbols-outlined text-lime-fg icon-lg shrink-0 mt-0.5">speed</span>
                <div>
                  <div className="font-label-caps text-xs uppercase text-lime-fg font-bold tracking-caps">{s.plot.metric.label}</div>
                  <div className="font-body-md text-body-md text-paper-fg/90 mt-0.5 leading-relaxed">As stated on their website.</div>
                </div>
              </div>
              <div className="sm:text-right shrink-0 bg-card-dark px-4 py-2 rounded-lg border border-border-dark">
                <div className="font-headline-md text-headline-md text-lime-fg leading-none">{s.plot.metric.value}</div>
              </div>
            </div>
          )}
          {s.plot.missing && <Missing text={s.plot.missing} />}
        </div>
        <div className="relative my-6">
          <div className="border-t-2 border-dashed border-ink-edge/30 w-full"></div>
          <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-paper px-3 font-label-caps text-xs uppercase tracking-caps text-ink-fg/60 select-none">✂ TEAR ALONG DOTTED LINE ✂</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-col gap-1">
            <div aria-hidden className="flex items-center gap-[2px] h-7 text-ink-fg overflow-hidden">
              {[3, 1, 4, 2, 1, 3, 5, 2, 1, 3, 2, 4, 1, 3, 2, 4, 1, 3, 2, 5, 1, 3, 2, 4].map((w, i) => (
                <span key={i} className="h-full bg-ink inline-block" style={{ width: w }}></span>
              ))}
            </div>
            <span className="font-label-caps text-xs tracking-caps text-ink-fg/60 uppercase">SYNOPSIS AUDITED // {brief.cited} FACTS CITED</span>
          </div>
          <div className="text-right sm:text-right">
            <span className="flex items-center gap-1 font-body-sm text-xs text-ink-fg/70">
              <span aria-hidden className="material-symbols-outlined icon-sm">link</span>
              <span>
                {site} · {asOf}
              </span>
            </span>
            <span className="font-label-caps text-xs text-ink-fg/50 uppercase block mt-0.5">FROM THEIR OWN WEBSITE · ZERO GUESSWORK</span>
          </div>
        </div>
      </article>

      {/* 2. THE CAST */}
      <article className={`${ARTICLE} dossier-card-tilt-alt`}>
        <CardHead n="02" sticker="THE CAST" tone="bg-violet text-primary-fg" title="Founders & Leadership" right="WHO'S WHO" />
        {s.cast.people.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {s.cast.people.map((p, i) => (
              <div key={p.name} className={`${ITEM} flex items-center gap-3`}>
                <div className={`w-11 h-11 rounded-full ${i % 2 ? "bg-pink" : "bg-violet"} text-paper-fg font-headline-md text-xl flex items-center justify-center shrink-0 shadow-[0_2px_0_0_var(--c-shadow)]`}>{initials(p.name)}</div>
                <div className="min-w-0">
                  <div className="font-body-md text-body-md font-bold text-ink-fg leading-tight">{p.name}</div>
                  <div className="font-body-sm text-body-sm text-ink-fg/80 truncate mt-0.5" title={p.title}>{p.title}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {s.cast.facts.length > 0 && (
          <div className="flex flex-col gap-3 mb-4">
            {s.cast.facts.map((f, i) => (
              <FactBox key={i} f={f} sources={sources} icon="groups" iconTone="text-violet-fg" />
            ))}
          </div>
        )}
        {s.cast.missing && <Missing text={s.cast.missing} />}
        <CardFoot site={site} asOf={asOf} right={plural(s.cast.people.length, "NAME")} />
      </article>

      {/* 3. BOX OFFICE */}
      <article className={`${ARTICLE} dossier-card-tilt`}>
        <CardHead n="03" sticker="BOX OFFICE" tone="bg-gold text-ink-fg" title="Funding, Customers & Scale" right="FINANCIAL HEALTH" />
        {s.box_office.facts.length > 0 && (
          <div className="flex flex-col gap-3 mb-4">
            {s.box_office.facts.map((f, i) => (
              <FactBox key={i} f={f} sources={sources} icon="account_balance" iconTone="text-gold-fg" />
            ))}
          </div>
        )}
        {s.box_office.missing && <Missing text={s.box_office.missing} />}
        <CardFoot site={site} asOf={asOf} right={plural(s.box_office.facts.length, "FACT")} />
      </article>

      {/* 4. BREAKING */}
      <article className={`${ARTICLE} dossier-card-tilt-alt`}>
        <CardHead n="04" sticker="BREAKING" tone="bg-pink-deep text-primary-fg" title="Dated News Dispatch" right="TABLOID RADAR" />
        {s.breaking.items.length > 0 && (
          <div className="flex flex-col gap-3 mb-4">
            {s.breaking.items.map((d, i) => (
              <div key={i} className={`${ITEM} flex items-start gap-4`}>
                <span className="font-label-caps text-xs bg-ink text-paper-fg px-3 py-1 rounded shrink-0 uppercase font-bold shadow-[0_1px_0_0_var(--c-shadow)] mt-0.5">{d.date}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-body-md text-body-md text-ink-fg leading-relaxed">{d.text}</div>
                  <SourceLink source={d.source} sources={sources} />
                </div>
              </div>
            ))}
          </div>
        )}
        {s.breaking.missing && <Missing text={s.breaking.missing} />}
        <CardFoot site={site} asOf={asOf} right={plural(s.breaking.items.length, "DISPATCH")} />
      </article>

      {/* 5. THE RIVALS */}
      <article className={`${ARTICLE} dossier-card-tilt`}>
        <CardHead n="05" sticker="THE RIVALS" tone="bg-sky text-ink-fg" title="Competitors & Moats" right="MARKET MAP" />
        {s.rivals.names.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-4">
            {s.rivals.names.map((n, i) => (
              <span key={n} className="bg-ink text-paper-fg font-label-caps text-label-caps px-4 py-2 rounded-full flex items-center gap-2 shadow-[0_1px_0_0_var(--c-shadow)]">
                <span className={`w-2 h-2 rounded-full ${["bg-pink", "bg-sky", "bg-gold", "bg-lime"][i % 4]}`}></span>
                {n}
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-3 mb-4">
          {s.rivals.edge && (
            <div className={`${ITEM} flex items-start gap-3`}>
              <span aria-hidden className="material-symbols-outlined text-sky-fg icon-md shrink-0 mt-0.5">verified</span>
              <div className="font-body-md text-body-md text-ink-fg leading-relaxed flex-1">
                <strong className="font-bold text-ink-fg">{company} Edge:</strong> {s.rivals.edge.text} <SourceLink source={s.rivals.edge.source} sources={sources} />
              </div>
            </div>
          )}
          {s.rivals.missing && (
            <div className="p-4 bg-orange/15 rounded-xl border border-orange/30 flex items-start gap-3">
              <span aria-hidden className="material-symbols-outlined text-orange-fg icon-md shrink-0 mt-0.5">crisis_alert</span>
              <div className="font-body-md text-body-md text-ink-fg leading-relaxed">
                <strong className="font-bold text-ink-fg">Not on their site:</strong> {s.rivals.missing}
              </div>
            </div>
          )}
        </div>
        <CardFoot site={site} asOf={asOf} right={plural(s.rivals.names.length, "RIVAL")} />
      </article>

      {/* 6. OFF-CAMERA */}
      <article className={`${ARTICLE} dossier-card-tilt-alt`}>
        <CardHead n="06" sticker="OFF-CAMERA" tone="bg-orange text-primary-fg" title="Culture & Interview Vibe" right="BEHIND THE SCENES" />
        {s.off_camera.facts.length > 0 && (
          <div className="flex flex-col gap-3 mb-4">
            {s.off_camera.facts.map((f, i) => (
              <FactBox key={i} f={f} sources={sources} icon={["forum", "speed", "psychology"][i % 3]} iconTone="text-orange-fg" />
            ))}
          </div>
        )}
        {s.off_camera.missing && <Missing text={s.off_camera.missing} />}
        <CardFoot site={site} asOf={asOf} right={plural(s.off_camera.facts.length, "FACT")} />
      </article>
    </div>
  );
}

function CheatSheet({ jobId, brief, company, quizScore }: { jobId: string; brief: Brief; company: string; quizScore: number | null }) {
  const tones = ["text-gold-fg", "text-lime-fg", "text-sky-fg"];
  const icons = ["trending_up", "hub", "database"];
  return (
    <div className="lg:col-span-4 flex flex-col gap-space-lg lg:sticky lg:top-[calc(var(--spacing-topbar)+2rem)]">
      <section className="bg-gold text-ink-fg rounded-2xl p-6 border-2 border-ink-edge shadow-[4px_4px_0_var(--c-shadow)] relative transition-all duration-fast hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] paper-grain-overlay dossier-card-tilt">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span aria-hidden className="material-symbols-outlined text-ink-fg icon-lg">smart_toy</span>
            <h2 className="font-headline-md text-headline-md uppercase tracking-wide leading-none text-ink-fg">SAY THIS, LOOK SMART</h2>
          </div>
          <span className="font-sticker-label text-xs bg-ink text-gold-fg px-3 py-1 rounded -rotate-3 font-bold uppercase shadow-[0_2px_0_0_var(--c-shadow)] shrink-0">GOLD AMMO</span>
        </div>
        <p className="font-body-sm text-body-sm font-bold text-ink-fg/85 mb-4">
          {brief.talkingPoints.length} talking points linking your CV to {company}:
        </p>
        <div className="flex flex-col gap-3">
          {brief.talkingPoints.map((p, i) => (
            <div key={i} className="p-4 bg-paper rounded-xl border-2 border-ink-edge shadow-[0_2px_0_0_var(--c-shadow)] transition-all hover:bg-primary">
              <div className="flex items-center justify-between mb-2">
                <span className={`font-label-caps text-xs bg-ink ${tones[i % 3]} px-2 py-1 rounded font-bold uppercase tracking-caps`}>
                  POINT 0{i + 1} • {p.title}
                </span>
                <span aria-hidden className="material-symbols-outlined icon-sm text-ink-fg/60">{icons[i % 3]}</span>
              </div>
              <p className="font-body-sm text-body-sm text-ink-fg leading-relaxed font-medium">{p.text}</p>
            </div>
          ))}
        </div>
        <StitchCopy
          className="mt-4 w-full flex items-center justify-center gap-2 bg-ink text-lime-fg font-body-md text-body-md font-bold py-3 px-4 rounded-xl shadow-[0_3px_0_0_var(--c-shadow)] hover:bg-card-dark active:scale-[0.98] transition-all cursor-pointer border-2 border-ink-edge"
          text={brief.talkingPoints.map((p) => `${p.title}: ${p.text}`).join("\n")}
        >
          <span aria-hidden className="material-symbols-outlined icon-md text-lime-fg">content_copy</span>
          <span className="text-paper-fg">Copy Ammo</span>
        </StitchCopy>
      </section>

      <section className="bg-violet text-primary-fg rounded-2xl p-6 border-2 border-ink-edge shadow-[4px_4px_0_var(--c-shadow)] relative transition-all duration-fast hover:-translate-y-1 hover:shadow-[0_8px_0_0_var(--c-shadow)] paper-grain-overlay dossier-card-tilt-alt">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span aria-hidden className="material-symbols-outlined text-lime-fg icon-lg">contact_support</span>
            <h2 className="font-headline-md text-headline-md uppercase tracking-wide leading-none text-paper-fg">ASK THE INTERVIEWER</h2>
          </div>
          <span className="font-sticker-label text-xs bg-lime text-ink-fg px-3 py-1 rounded rotate-2 font-bold uppercase shadow-[0_2px_0_0_var(--c-shadow)] shrink-0">{brief.questionsToAsk.length} INSIDER Qs</span>
        </div>
        <p className="font-body-sm text-body-sm text-paper-fg/90 mb-4 font-bold">{brief.questionsToAsk.length} questions that make you sound like an insider:</p>
        <div className="flex flex-col gap-3">
          {brief.questionsToAsk.map((q, i) => (
            <div key={i} className="p-3 bg-paper rounded-xl flex items-center justify-between gap-3 border-2 border-ink-edge shadow-[0_2px_0_0_var(--c-shadow)] group transition-all hover:bg-primary">
              <span className="font-body-sm text-body-sm text-ink-fg leading-snug flex-1 font-medium">
                {i + 1}. &quot;{q}&quot;
              </span>
              <StitchCopy className="copy-q-btn p-2 text-ink-fg/70 hover:text-ink-fg rounded-lg hover:bg-ink/10 transition-colors shrink-0 bg-ink/5 border border-ink-edge/20 cursor-pointer" text={q} title="Copy Question" label={`Copy question: ${q}`}>
                <span aria-hidden className="material-symbols-outlined icon-sm">content_copy</span>
              </StitchCopy>
            </div>
          ))}
        </div>
      </section>

      <PopQuiz jobId={jobId} quiz={brief.quiz} savedScore={quizScore} />
    </div>
  );
}

/* Port of Stitch 07-company-brief, filled from the company's own website. */
export default async function CompanyPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "company");
  const company = ctx.job.company_name;
  const role = ctx.job.role_title;
  const supabase = await createClient();
  const { data: row } = await supabase.from("company_briefs").select("*").eq("job_id", jobId).maybeSingle();
  const brief = row ? readBrief(row) : null;
  const site = row?.site_url ? shortUrl(row.site_url) : shortUrl(ctx.job.company_url || "");
  const asOf = row ? monthYear(row.updated_at) : "";
  const words = brief ? [brief.sections, brief.talkingPoints, brief.questionsToAsk].map((x) => JSON.stringify(x)).join(" ").split(/\s+/).length : 0;
  const readMins = Math.max(1, Math.round(words / 200));
  const status = (brief ? "done" : row?.status === "running" ? "running" : row?.status === "failed" ? "failed" : "pending") as "done" | "running" | "failed" | "pending";

  let body: ReactNode;
  if (brief) {
    body = (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start mb-space-xl">
        <Dossier brief={brief} company={company} site={site} asOf={asOf} />
        <CheatSheet jobId={jobId} brief={brief} company={company} quizScore={row?.quiz_score ?? null} />
      </div>
    );
  } else {
    body = <BriefPanel jobId={jobId} company={company} url={ctx.job.company_url} status={status === "done" ? "pending" : status} error={row?.error ?? null} />;
  }

  return (
    <div className="flex flex-col w-full">
      {/* BREADCRUMB / STEP INDICATOR */}
      <div className="flex items-center justify-between pb-space-lg">
        <div className="flex items-center gap-space-sm flex-wrap">
          <span className="inline-flex items-center gap-2 px-space-sm py-1 rounded bg-surface-container-high text-lime-fg font-label-caps text-label-caps uppercase">
            <span className="w-2 h-2 rounded-full bg-lime animate-pulse"></span>
            STEP 2 OF 5
          </span>
          <span className="text-outline text-body-sm font-body-sm font-bold">•</span>
          <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-caps">
            COMPANY BRIEF / {company.toUpperCase()} ({role.toUpperCase()})
          </span>
          <span className="text-outline text-body-sm font-body-sm font-bold">•</span>
          <span className="inline-flex items-center gap-1 font-label-caps text-label-caps text-sky-fg bg-sky/10 px-2 py-1 rounded">
            <span aria-hidden className="material-symbols-outlined icon-sm">public</span>
            {brief ? "FROM THEIR WEBSITE" : "BRIEF NOT READY"}
          </span>
        </div>
        {brief && (
          <div className="hidden sm:flex items-center gap-space-xs text-outline font-label-caps text-label-caps">
            <span aria-hidden className="material-symbols-outlined icon-sm">schedule</span>
            <span>EST. READ TIME: {readMins} MIN</span>
          </div>
        )}
      </div>

      {/* MASTHEAD HERO CARD (FILMI POSTER SUNBURST) */}
      <div
        className="relative w-full rounded-2xl overflow-hidden mb-space-xl p-space-lg sm:p-space-xl bg-pink gossip-hero shadow-[0_4px_0_0_var(--c-shadow)]"
      >
        <div className="absolute -right-6 -bottom-8 pointer-events-none opacity-15 select-none text-ink-fg">
          <span aria-hidden className="material-symbols-outlined text-[200px] leading-none">movie</span>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div className="max-w-2xl">
            <div className="flex items-center gap-space-sm mb-space-xs">
              <span className="inline-block bg-ink text-gold-fg font-sticker-label text-sticker-label px-3 py-1 rounded -rotate-3 shadow-[0_2px_0_0_var(--c-shadow)]">⚡ GOSSIP, BUT CITED</span>
              {site && <span className="font-label-caps text-label-caps text-ink-fg/80 tracking-caps uppercase">{site}</span>}
            </div>
            <h1 className="font-headline-lg text-headline-lg text-ink-fg uppercase tracking-wide leading-none drop-shadow-sm mb-space-xs">EXCLUSIVE: {company} EXPOSED</h1>
            <p className="font-body-lg text-body-lg text-ink-fg/90 font-medium max-w-xl">Ten minutes of reading. Zero &quot;so, what does your company do?&quot; moments. Ever again.</p>
          </div>
          {brief && (
            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <div className="bg-ink/90 backdrop-blur-sm p-3 rounded-xl text-paper-fg">
                <div className="flex items-center gap-2">
                  <span aria-hidden className="material-symbols-outlined text-lime-fg icon-md">bolt</span>
                  <span className="font-label-caps text-label-caps text-lime-fg uppercase">Intel Sources</span>
                </div>
                <div className="font-title-lg text-title-lg text-primary-fg font-bold mt-0.5" data-testid="cited-count">
                  {brief.cited} cited facts
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  From {brief.sources.length} page{brief.sources.length === 1 ? "" : "s"} of their website · {asOf}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {body}

      {/* PERSISTENT BOTTOM FOOTER BAR */}
      <nav aria-label="Step navigation" className="sticky bottom-4 z-30 w-full mt-auto">
        <div className="bg-card-dark/95 backdrop-blur-md rounded-2xl p-4 shadow-[0_6px_0_0_var(--c-shadow)] flex flex-col sm:flex-row items-center justify-between gap-space-md">
          <Link className="flex items-center gap-space-xs text-on-surface hover:text-primary-fg font-body-md text-body-md font-bold px-4 h-control-md rounded-full bg-surface-container hover:bg-surface-container-high transition-colors" href={stepHref(jobId, "resume")}>
            <span aria-hidden className="material-symbols-outlined icon-md">arrow_back</span>
            <span>Back: Resume</span>
          </Link>
          <div className="flex items-center gap-3 text-center flex-wrap justify-center">
            <span aria-hidden className="w-2 h-2 rounded-full bg-lime"></span>
            <span className="font-label-caps text-label-caps text-on-surface uppercase tracking-caps">
              Step 2 of 5 {ctx.progress.company === "done" ? "Complete" : "In progress"} • {brief ? `${brief.cited} Facts Cited` : "Brief Not Ready"}
            </span>
            {brief && <StitchMarkDone jobId={jobId} step="company" done={ctx.progress.company === "done"} label="I've read it" doneLabel="Brief read" />}
          </div>
          <Link className="flex items-center gap-space-xs bg-lime text-ink-fg font-body-md text-body-md font-bold px-6 py-3 rounded-xl shadow-[0_3px_0_0_var(--c-shadow)] hover:bg-lime/90 active:scale-[0.98] transition-all" href={stepHref(jobId, "questions")}>
            <span>Next: Questions</span>
            <span aria-hidden className="material-symbols-outlined icon-md">arrow_forward</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
