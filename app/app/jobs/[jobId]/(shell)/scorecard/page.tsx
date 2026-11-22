import type { Metadata } from "next";
import { PageFooter } from "@/components/app/PageFooter";
import { PageHeader, SampleBanner } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { markViewedDone, requireActiveJob, stepTitle } from "@/lib/data";
import { sampleScorecard } from "@/lib/sample";
import { verdictFor } from "@/lib/scores";
import { stepHref } from "@/lib/steps";
import { ReceiptActions } from "./ReceiptActions";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Scorecard") };
}

export default async function ScorecardPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await requireActiveJob(jobId);

  if (!ctx.scorecardUnlocked) {
    return (
      <div className="mx-auto max-w-3xl py-10 text-center" data-testid="scorecard-locked">
        <span className="mx-auto grid size-20 place-items-center rounded-full border-2 border-black bg-card-2">
          <Icon name="lock" className="text-4xl" />
        </span>
        <h1 className="mt-6 font-display text-5xl text-fg-strong uppercase">No reviews yet</h1>
        <p className="mx-auto mt-3 max-w-md text-fg">Your scorecard appears after your first mock round. Do Round 1 and the critics will have something to say.</p>
        <ButtonLink href={stepHref(jobId, "interview")} variant="lime" size="lg" icon="videocam" className="mt-8">
          Start a mock round
        </ButtonLink>
        <PageFooter jobId={jobId} step="scorecard" scorecardUnlocked={false} />
      </div>
    );
  }

  await markViewedDone(jobId, "scorecard", ctx.progress.scorecard);
  const latest = ctx.completedInterviews[0];
  const sc = sampleScorecard;
  const verdict = verdictFor(sc.overall);
  const nextRound = latest.round === 1 ? 2 : 1;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        kicker={`Step 6 · Scorecard · Round ${latest.round}`}
        title="The reviews are in"
        sub={`${verdict}. Every score comes with the moment that earned it.`}
        aside={
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/app/jobs/${jobId}/room?round=${latest.round}`} variant="ghost" icon="replay">
              Retake Round {latest.round}
            </ButtonLink>
            <ButtonLink href={`/app/jobs/${jobId}/room?round=${nextRound}`} variant="lime" iconRight="arrow_forward">
              {nextRound === 2 ? "Start Round 2: HR" : "Start Round 1: Technical"}
            </ButtonLink>
          </div>
        }
      />
      <SampleBanner what="a sample scorecard" when="when real interview scoring ships in a later update" />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <section aria-labelledby="dims" className="rounded-card border border-line bg-card p-5">
            <h2 id="dims" className="font-pop text-sm font-bold uppercase">
              Seven scores, with receipts
            </h2>
            <ul className="mt-4 space-y-5">
              {sc.dimensions.map((d) => (
                <li key={d.name}>
                  <ScoreBar label={d.name} value={d.score} />
                  <p className="mt-1 text-xs text-muted">
                    <span className="font-mono">{d.at}</span> · {d.quote}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="delivery">
            <h2 id="delivery" className="font-display text-3xl text-fg-strong uppercase">
              Delivery
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
              {sc.delivery.map((s) => (
                <div key={s.label} className="rounded-card border border-line bg-card p-4">
                  <p className="font-mono text-[10px] font-bold tracking-widest text-muted uppercase">{s.label}</p>
                  <p className="font-display text-3xl text-fg-strong">{s.value}</p>
                  <p className="text-xs text-muted">{s.note}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="mismatch" className="rounded-card border-2 border-black bg-pink p-5 text-on-accent shadow-[var(--shadow-pop)]">
            <h2 id="mismatch" className="font-pop text-xs font-bold tracking-widest uppercase">
              Continuity error
            </h2>
            <p className="mt-2 text-sm">{sc.inconsistency.said}</p>
            <p className="text-sm font-bold">{sc.inconsistency.cv}</p>
          </section>

          <section aria-labelledby="cut">
            <h2 id="cut" className="font-display text-3xl text-fg-strong uppercase">
              Director&apos;s cut
            </h2>
            <p className="mt-1 text-sm text-muted">Q: {sc.directorsCut.question}</p>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div className="rounded-card border border-line bg-card p-4">
                <Chip>What you said</Chip>
                <p className="mt-2 text-sm text-muted">{sc.directorsCut.original}</p>
              </div>
              <div className="rounded-card border-2 border-lime bg-card p-4">
                <Chip tone="lime">Stronger take</Chip>
                <p className="mt-2 text-sm text-fg-strong">{sc.directorsCut.better}</p>
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <ReceiptActions
            title={`Round ${latest.round} · ${ctx.job.company_name}`}
            lines={sc.dimensions.map((d) => ({ label: d.name, value: `${d.score}/10` }))}
            overall={sc.overall}
            archetype={sc.archetype}
          />
          <section aria-labelledby="fixes" className="rounded-card border-2 border-black bg-gold p-5 text-on-accent shadow-[var(--shadow-pop)]">
            <h2 id="fixes" className="font-pop text-xs font-bold tracking-widest uppercase">
              Three fixes before the premiere
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
              {sc.fixes.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
          </section>
        </aside>
      </div>

      <PageFooter jobId={jobId} step="scorecard" scorecardUnlocked />
    </div>
  );
}
