import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BottomBar, nextStepAction } from "@/components/app/BottomBar";
import { PageHeader } from "@/components/app/PageHeader";
import { StitchCopy } from "@/components/stitch/StitchCopy";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { readBrief, type Brief, type Fact, type Source } from "@/lib/company";
import { loadStep, stepTitle } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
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
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

const H2 = "text-h3 font-sans font-semibold text-fg-strong";

/** The page a fact came from, opened in a new tab. */
function SourceLink({ source, sources }: { source: string; sources: Source[] }) {
  const s = sources.find((x) => x.id === source);
  if (!s) return null;
  const path = shortUrl(s.url).split("/").slice(1).join("/") || "home page";
  return (
    <a
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
      title={s.url}
      className="tap-target inline-flex max-w-full items-center gap-1 self-start text-caption text-muted underline-offset-2 hover:text-fg hover:underline"
    >
      <Icon name="link" className="icon-sm shrink-0" />
      <span className="truncate">{path}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Missing({ text }: { text: string }) {
  return (
    <p className="mt-4 flex items-start gap-2 rounded-field bg-card-2 px-4 py-3 text-body text-fg">
      <Icon name="info" className="icon-md mt-px shrink-0 text-muted" />
      <span>
        <span className="font-semibold text-fg-strong">Not on their site: </span>
        {text}
      </span>
    </p>
  );
}

function Facts({ facts, sources }: { facts: Fact[]; sources: Source[] }) {
  if (facts.length === 0) return null;
  return (
    <ul className="mt-4 grid">
      {facts.map((f, i) => (
        <li key={i} className="flex flex-col gap-1 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
          <span className="text-body-l text-fg">{f.text}</span>
          <SourceLink source={f.source} sources={sources} />
        </li>
      ))}
    </ul>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Card as="section" aria-labelledby={id}>
      <h2 id={id} className={H2}>
        {title}
      </h2>
      {children}
    </Card>
  );
}

/** The article: what the brief found, section by section, every line linked to its page. */
function Article({ jobId, brief, company, quizScore }: { jobId: string; brief: Brief; company: string; quizScore: number | null }) {
  const { sections: s, sources } = brief;
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <Section id="plot-h" title="What they do">
        <Facts facts={s.plot.facts} sources={sources} />
        {s.plot.missing && <Missing text={s.plot.missing} />}
      </Section>

      <Section id="money-h" title="Customers, money and scale">
        <Facts facts={s.box_office.facts} sources={sources} />
        {s.box_office.missing && <Missing text={s.box_office.missing} />}
      </Section>

      <Section id="news-h" title="Recent news">
        {s.breaking.items.length > 0 && (
          <ul className="mt-4 grid">
            {s.breaking.items.map((d, i) => (
              <li key={i} className="grid gap-1 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-4">
                <span className="text-caption font-semibold text-muted tabular-nums sm:pt-1">{d.date}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-body-l text-fg">{d.text}</span>
                  <SourceLink source={d.source} sources={sources} />
                </span>
              </li>
            ))}
          </ul>
        )}
        {s.breaking.missing && <Missing text={s.breaking.missing} />}
      </Section>

      <Section id="rivals-h" title="Competitors">
        {s.rivals.names.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {s.rivals.names.map((n) => (
              <li key={n} className="rounded-full border border-line bg-card-2 px-3 py-1 text-body text-fg">
                {n}
              </li>
            ))}
          </ul>
        )}
        {s.rivals.edge && (
          <div className="mt-4 flex flex-col gap-1">
            <p className="text-body-l text-fg">
              <span className="font-semibold text-fg-strong">Where {company} stands out: </span>
              {s.rivals.edge.text}
            </p>
            <SourceLink source={s.rivals.edge.source} sources={sources} />
          </div>
        )}
        {s.rivals.missing && <Missing text={s.rivals.missing} />}
      </Section>

      <Section id="culture-h" title="Culture and how they hire">
        <Facts facts={s.off_camera.facts} sources={sources} />
        {s.off_camera.missing && <Missing text={s.off_camera.missing} />}
      </Section>

      <Card as="section" aria-labelledby="ask-h">
        <h2 id="ask-h" className={H2}>
          Questions to ask them
        </h2>
        <p className="mt-1 text-body text-muted">Use one or two at the end of the interview.</p>
        <ol className="mt-4 grid">
          {brief.questionsToAsk.map((q, i) => (
            <li key={i} className="flex items-start gap-3 border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
              <span aria-hidden className="w-4 shrink-0 pt-0.5 text-body font-semibold text-muted tabular-nums">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 text-body-l text-fg">{q}</span>
              <StitchCopy
                className="-my-2 grid size-tap shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-card-2 hover:text-fg"
                text={q}
                title="Copy question"
                label={`Copy question: ${q}`}
              >
                <Icon name="content_copy" className="icon-sm" />
              </StitchCopy>
            </li>
          ))}
        </ol>
      </Card>

      <PopQuiz jobId={jobId} quiz={brief.quiz} savedScore={quizScore} />
    </div>
  );
}

/** The side panel: key facts, the people, and what to say. */
function SidePanel({ brief, company, site, asOf }: { brief: Brief; company: string; site: string; asOf: string }) {
  const { sections: s, sources } = brief;
  return (
    <aside aria-label={`${company} at a glance`} className="flex min-w-0 flex-col gap-6">
      <Card as="section" aria-labelledby="facts-h">
        <h2 id="facts-h" className={H2}>
          Key facts
        </h2>
        <dl className="mt-4 grid gap-3">
          {s.plot.metric && (
            <div className="border-b border-line pb-3">
              <dt className="text-caption text-muted">{s.plot.metric.label}</dt>
              <dd className="mt-0.5 font-unbounded text-[24px] font-bold leading-8 text-fg-strong">{s.plot.metric.value}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-3">
            <dt className="shrink-0 text-body text-muted">Website</dt>
            <dd className="min-w-0 truncate text-body font-semibold text-fg-strong" title={site}>
              {site || "Not given"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-body text-muted">Pages read</dt>
            <dd className="text-body font-semibold text-fg-strong tabular-nums">{sources.length}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-body text-muted">Researched</dt>
            <dd className="text-body font-semibold text-fg-strong">{asOf}</dd>
          </div>
        </dl>
      </Card>

      <Card as="section" aria-labelledby="people-h">
        <h2 id="people-h" className={H2}>
          People
        </h2>
        {s.cast.people.length > 0 ? (
          <ul className="mt-4 grid gap-3">
            {s.cast.people.map((p) => (
              <li key={p.name} className="flex items-center gap-3">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-card-3 text-caption font-semibold text-fg-strong">
                  {initials(p.name)}
                </span>
                <span className="min-w-0">
                  <span className="block text-body font-semibold text-fg-strong">{p.name}</span>
                  <span className="block text-caption text-muted">{p.title}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          !s.cast.missing && <p className="mt-2 text-body text-fg">Their site doesn&apos;t name the team.</p>
        )}
        {s.cast.facts.length > 0 && (
          <div className="mt-4 border-t border-line pt-4">
            <Facts facts={s.cast.facts} sources={sources} />
          </div>
        )}
        {s.cast.missing && <Missing text={s.cast.missing} />}
      </Card>

      <Card as="section" tone="highlight" aria-labelledby="say-h">
        <div className="flex items-center justify-between gap-3">
          <h2 id="say-h" className={H2}>
            Talking points
          </h2>
          <span className="text-caption text-muted">{plural(brief.talkingPoints.length, "point")}</span>
        </div>
        <p className="mt-1 text-body text-muted">Your CV, linked to what {company} cares about.</p>
        <ol className="mt-4 grid gap-4">
          {brief.talkingPoints.map((p, i) => (
            <li key={i}>
              <p className="text-body font-semibold text-fg-strong">{p.title}</p>
              <p className="mt-0.5 text-body text-fg">{p.text}</p>
            </li>
          ))}
        </ol>
        {brief.talkingPoints.length > 0 && (
          <StitchCopy className={buttonClasses("secondary", "sm", "mt-5 w-full")} text={brief.talkingPoints.map((p) => `${p.title}: ${p.text}`).join("\n")} label="Copy talking points">
            <Icon name="content_copy" className="icon-sm" />
            <span>Copy talking points</span>
          </StitchCopy>
        )}
      </Card>
    </aside>
  );
}

/* Step 2 Company: the brief as an article, with a side panel of key facts, people and talking points. */
export default async function CompanyPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "company");
  const company = ctx.job.company_name;
  const supabase = await createClient();
  const { data: row } = await supabase.from("company_briefs").select("*").eq("job_id", jobId).maybeSingle();
  const brief = row ? readBrief(row) : null;
  const site = row?.site_url ? shortUrl(row.site_url) : shortUrl(ctx.job.company_url || "");
  const asOf = row ? monthYear(row.updated_at) : "";
  const words = brief ? [brief.sections, brief.talkingPoints, brief.questionsToAsk].map((x) => JSON.stringify(x)).join(" ").split(/\s+/).length : 0;
  const readMins = Math.max(1, Math.round(words / 200));
  const status = (brief ? "done" : row?.status === "running" ? "running" : row?.status === "failed" ? "failed" : "pending") as "done" | "running" | "failed" | "pending";

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        step="company"
        title={<>Exclusive: {company} exposed</>}
        sub={brief ? `About ${readMins} ${readMins === 1 ? "minute" : "minutes"} of reading. Every fact links to their own website.` : "Ten minutes of reading, so you never ask what the company does."}
        aside={
          brief && (
            <div className="rounded-panel border border-line bg-panel px-5 py-4">
              <p className="text-h3 font-semibold text-fg-strong" data-testid="cited-count">
                {brief.cited} cited facts
              </p>
              <p className="mt-1 text-caption text-muted">
                From {plural(brief.sources.length, "page")}
                {site ? ` of ${site}` : ""} · {asOf}
              </p>
            </div>
          )
        }
      />

      {brief ? (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Article jobId={jobId} brief={brief} company={company} quizScore={row?.quiz_score ?? null} />
          <SidePanel brief={brief} company={company} site={site} asOf={asOf} />
        </div>
      ) : (
        <BriefPanel jobId={jobId} company={company} url={ctx.job.company_url} status={status === "done" ? "pending" : status} error={row?.error ?? null} />
      )}

      <BottomBar
        jobId={jobId}
        step="company"
        next={nextStepAction(jobId, "company", ctx.scorecardUnlocked)}
        nextVariant={brief ? "primary" : "secondary"}
        middle={brief && <StitchMarkDone jobId={jobId} step="company" done={ctx.progress.company === "done"} label="I've read it" doneLabel="Brief read" />}
      />
    </div>
  );
}
