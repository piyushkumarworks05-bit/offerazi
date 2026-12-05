import type { Metadata } from "next";
import Link from "next/link";
import { BottomBar } from "@/components/app/BottomBar";
import { PageHeader } from "@/components/app/PageHeader";
import { StitchCopy } from "@/components/stitch/StitchCopy";
import { ButtonLink, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Receipt, type ReceiptLine } from "@/components/ui/Receipt";
import { cn } from "@/lib/cn";
import { markViewedDone, requireActiveJob, stepTitle } from "@/lib/data";
import { durationLabel, mmss, paceLabel, TARGET_ANSWER_SEC, type DimensionKey, type Moment, type ScorecardData } from "@/lib/interview";
import { readScorecard } from "@/lib/interview-server";
import { stepHref } from "@/lib/steps";
import { createClient } from "@/lib/supabase/server";
import { DrillButton, ReceiptActions, RetryScore } from "./ScorecardActions";

type Props = { params: Promise<{ jobId: string }>; searchParams: Promise<{ round?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Scorecard") };
}

const ROUND_NAME = { 1: "Role", 2: "HR" } as const;
const VERDICT: Record<ScorecardData["verdict"], string> = { HIT: "Strong pass", "SEMI-HIT": "Nearly there", FLOP: "Needs work" };
/** The three rings. Overall is still the stored average of all seven scores. */
const RINGS: { key: DimensionKey; label: string; color: string }[] = [
  { key: "content", label: "Content", color: "var(--c-ring-1)" },
  { key: "delivery", label: "Delivery", color: "var(--c-ring-2)" },
  { key: "structure", label: "Structure", color: "var(--c-ring-3)" },
];

const clip = (text: string, n: number) => (text.length > n ? `${text.slice(0, n - 1).trimEnd()}…` : text);
const at = (s: number | null) => (s === null ? "--:--" : mmss(s));
const moment = (m: Moment | null) => (m ? `@${at(m.at)} “${clip(m.text, 38)}”` : "Not enough answers");
const barTone = (score: number) => (score >= 7 ? "bg-good" : score >= 6 ? "bg-ok" : "bg-low");

const H2 = "text-h3 font-sans font-semibold text-fg-strong";

function Ring({ r, value, color }: { r: number; value: number; color: string }) {
  const c = 2 * Math.PI * r;
  return (
    <>
      <circle cx="110" cy="110" r={r} fill="none" stroke="var(--c-card-3)" strokeWidth="18" />
      {value > 0 && (
        <circle cx="110" cy="110" r={r} fill="none" stroke={color} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${(Math.min(10, value) / 10) * c} ${c}`} transform="rotate(-90 110 110)" />
      )}
    </>
  );
}

function RoundTabs({ jobId, rounds, current }: { jobId: string; rounds: readonly (1 | 2)[]; current: number }) {
  return (
    <nav aria-label="Rounds" data-testid="round-tabs" className="flex rounded-full border border-line p-1">
      {rounds.map((r) => (
        <Link
          key={r}
          href={`${stepHref(jobId, "scorecard")}?round=${r}`}
          aria-current={r === current ? "page" : undefined}
          className={cn(
            "inline-flex h-control-sm items-center whitespace-nowrap rounded-full px-4 text-body transition-colors",
            r === current ? "bg-card-3 font-semibold text-fg-strong" : "text-muted hover:text-fg",
          )}
        >
          Round {r}: {ROUND_NAME[r]}
        </Link>
      ))}
    </nav>
  );
}

function StatTile({ label, value, goal, onTarget, note, testId }: { label: string; value: string; goal: string; onTarget: boolean | null; note: string; testId?: string }) {
  return (
    <div className="rounded-panel border border-line bg-panel px-5 py-4">
      <p className="text-caption text-muted">{label}</p>
      <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-unbounded text-[24px] font-bold leading-8 text-fg-strong tabular-nums" data-testid={testId}>
          {value}
        </span>
        <span className="text-caption text-muted">{goal}</span>
      </p>
      <p className={cn("mt-2 flex items-center gap-1.5 text-caption", onTarget === null ? "text-muted" : onTarget ? "text-good-fg" : "text-low-fg")}>
        {onTarget !== null && <Icon name={onTarget ? "check_circle" : "error"} className="icon-sm" />}
        {note}
      </p>
    </div>
  );
}

/* Step 2 Scorecard: rings summary, three plain stat tiles, top 3 fixes, then the detail. */
export default async function ScorecardPage({ params, searchParams }: Props) {
  const { jobId } = await params;
  const { round: roundParam } = await searchParams;
  const ctx = await requireActiveJob(jobId);
  const company = ctx.job.company_name;

  if (!ctx.scorecardUnlocked) {
    return (
      <div className="flex w-full flex-col">
        <PageHeader step="scorecard" title="No reviews yet" sub="Your scorecard appears after your first mock round." />
        <Card as="section" pad="lg" aria-labelledby="locked-h" data-testid="scorecard-locked" className="max-w-[720px]">
          <h2 id="locked-h" className="flex items-center gap-2 text-h2 text-fg-strong">
            <Icon name="lock" className="icon-md text-muted" /> Do Round 1 first
          </h2>
          <p className="mt-3 text-body-l text-fg">Answer a few questions with Naisha and you&apos;ll get seven scores, your top fixes and stronger versions of your answers.</p>
          <div className="mt-6">
            <ButtonLink href={stepHref(jobId, "interview")} size="lg" icon="videocam">
              Start a mock round
            </ButtonLink>
          </div>
        </Card>
        <BottomBar jobId={jobId} step="scorecard" middle={<span>Locked until your first mock round</span>} />
      </div>
    );
  }

  await markViewedDone(jobId, "scorecard", ctx.progress.scorecard);
  const doneRounds = ([1, 2] as const).filter((r) => ctx.completedInterviews.some((i) => i.round === r));
  const wanted = Number(roundParam);
  const round = doneRounds.find((r) => r === wanted) ?? ctx.completedInterviews[0].round;
  const interview = ctx.completedInterviews.find((i) => i.round === round)!;
  const supabase = await createClient();
  const { data: row } = await supabase.from("scorecards").select("*").eq("interview_id", interview.id).maybeSingle();
  const sc = row ? readScorecard(row) : null;
  const roundName = ROUND_NAME[round as 1 | 2] ?? "Role";
  const roomHref = (r: number) => `${stepHref(jobId, "interview")}?round=${r}`;
  const next = round === 1 ? { href: roomHref(2), label: "Start Round 2: HR" } : { href: stepHref(jobId, "overview"), label: "Back to Overview" };
  const tabs = doneRounds.length > 1 ? <RoundTabs jobId={jobId} rounds={doneRounds} current={round} /> : null;

  if (!sc) {
    return (
      <div className="flex w-full flex-col">
        <PageHeader step="scorecard" title="Still writing your review" sub={`Round ${round}: ${roundName}. Your answers are saved.`} aside={tabs} />
        <Card as="section" pad="lg" aria-labelledby="retry-h" data-testid="scorecard-retry" className="max-w-[720px]">
          <h2 id="retry-h" className="text-h2 text-fg-strong">
            The scoring didn&apos;t finish
          </h2>
          <p className="mt-3 text-body-l text-fg">Your transcript is safe. Give it another go and your seven scores will appear here.</p>
          <div className="mt-6">
            <RetryScore jobId={jobId} interviewId={interview.id} />
          </div>
        </Card>
        <BottomBar jobId={jobId} step="scorecard" middle={<span>Round {round} saved · review pending</span>} />
      </div>
    );
  }

  const d = sc.delivery;
  const code = `PH-${interview.id.slice(0, 4).toUpperCase()}`;
  const dimScore = (k: DimensionKey) => sc.dimensions.find((x) => x.key === k)?.score ?? 0;
  const receiptLines: ReceiptLine[] = [
    { label: "Round", value: `${round} · ${roundName}` },
    { label: "Duration", value: durationLabel(d.durationSec) },
    { label: "Strongest", value: moment(d.strongest) },
    { label: "Weakest", value: moment(d.weakest) },
    { label: "Fillers", value: d.fillerTotal ? `${d.fillerTotal}${d.topFiller ? ` (mostly “${d.topFiller}”)` : ""}` : "0" },
    { label: "Pace", value: d.wpm === null ? "Typed answers" : `${d.wpm} WPM · ${paceLabel(d.wpm)}` },
  ];
  const avg = d.avgAnswerSec;
  const paceOk = d.wpm === null ? null : d.wpm >= 130 && d.wpm <= 150;
  const avgOk = avg >= 30 && avg <= TARGET_ANSWER_SEC;
  const fixes = sc.topFixes.slice(0, 3);

  return (
    <div className="flex w-full flex-col">
      <PageHeader
        step="scorecard"
        title={sc.headline}
        sub={`Round ${round}: ${roundName} with Naisha · ${durationLabel(d.durationSec)} · ${d.answers} ${d.answers === 1 ? "answer" : "answers"}`}
        aside={
          <div className="flex flex-wrap items-center gap-3">
            {tabs}
            <ButtonLink href={roomHref(round)} variant="secondary" size="sm" icon="replay">
              Retake Round {round}
            </ButtonLink>
          </div>
        }
      />

      {/* Summary: rings + the three delivery numbers */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card as="section" aria-labelledby="scores-h" pad="lg" className="flex flex-col items-center gap-8 sm:flex-row sm:gap-10">
          <svg viewBox="0 0 220 220" aria-hidden className="size-[180px] shrink-0 sm:size-[220px]">
            {RINGS.map((ring, i) => (
              <Ring key={ring.key} r={96 - i * 24} value={dimScore(ring.key)} color={ring.color} />
            ))}
          </svg>
          <div className="min-w-0 self-stretch sm:self-center">
            <h2 id="scores-h" className="text-caption font-semibold text-muted">
              Overall
            </h2>
            <p className="font-unbounded text-[56px] font-bold leading-[60px] text-fg-strong tabular-nums sm:text-[64px] sm:leading-[68px]">
              <span data-testid="scorecard-overall">{sc.overall.toFixed(1)}</span>
              <span className="text-body-l font-semibold text-muted">/10</span>
            </p>
            <p className="mt-1 text-body text-fg">
              {VERDICT[sc.verdict]} · average of all 7 scores
            </p>
            <ul className="mt-5 grid gap-2">
              {RINGS.map((ring) => (
                <li key={ring.key} className="flex items-center gap-3 text-body-l text-fg">
                  <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: ring.color }} />
                  <span className="w-28 min-w-0">{ring.label}</span>
                  <span className="shrink-0 font-semibold text-fg-strong tabular-nums">{dimScore(ring.key).toFixed(1)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <section aria-label="How you spoke" data-testid="delivery-stats" className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <StatTile
            label="Speaking pace"
            value={d.wpm === null ? "Typed" : `${d.wpm} wpm`}
            goal="Goal 130–150"
            onTarget={paceOk}
            note={d.wpm === null ? "Pace is only measured for spoken answers" : paceLabel(d.wpm)}
          />
          <StatTile
            label="Filler words"
            value={String(d.fillerTotal)}
            testId="filler-total"
            goal="Goal under 5"
            onTarget={d.fillerTotal < 5}
            note={d.topFiller ? `Mostly “${d.topFiller}” (${d.fillers[d.topFiller]})` : "None caught"}
          />
          <StatTile
            label="Average answer"
            value={durationLabel(avg)}
            goal={`Goal under ${durationLabel(TARGET_ANSWER_SEC)}`}
            onTarget={avgOk}
            note={avg > TARGET_ANSWER_SEC ? "A bit long. Cut to the result sooner" : avg < 30 ? "A bit short. Add one example" : "Good length"}
          />
        </section>
      </div>

      {/* Top 3 fixes */}
      <Card as="section" aria-labelledby="fixes-h" data-testid="top-fixes" className="mt-6">
        <h2 id="fixes-h" className={H2}>
          Top {Math.max(1, fixes.length)} {fixes.length === 1 ? "fix" : "fixes"}
        </h2>
        {fixes.length === 0 ? (
          <p className="mt-3 text-body text-fg">No fixes this round. Keep rehearsing what worked.</p>
        ) : (
          <ol className="mt-4 grid">
            {fixes.map((f, i) => (
              <li key={i} className="flex flex-col gap-3 border-t border-line py-4 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
                <span className="flex min-w-0 flex-1 items-start gap-4">
                  <span aria-hidden className="w-4 shrink-0 font-unbounded text-body font-bold text-muted">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-body-l font-semibold text-fg-strong">{f.title}</span>
                    <span className="mt-0.5 block text-body text-fg">{f.why}</span>
                  </span>
                </span>
                <DrillButton jobId={jobId} interviewId={interview.id} index={i} drilled={!!f.drilled?.length} />
              </li>
            ))}
          </ol>
        )}
      </Card>

      {/* Detail: all seven scores, CV check, key moments; the receipt on the side */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card as="section" aria-labelledby="dims-h">
            <h2 id="dims-h" className={H2}>
              All 7 scores
            </h2>
            <ul className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-2">
              {sc.dimensions.map((dim) => (
                <li key={dim.key} data-testid={`dim-${dim.key}`} className="min-w-0">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="text-body font-semibold text-fg-strong">{dim.label}</span>
                    <span className="text-body font-semibold text-fg-strong tabular-nums">{dim.score.toFixed(1)}</span>
                  </p>
                  <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-card-3">
                    <div className={cn("h-full rounded-full", barTone(dim.score))} style={{ width: `${Math.min(100, dim.score * 10)}%` }} />
                  </div>
                  <p className="mt-2 text-body text-fg">
                    {dim.quote ? (
                      <>
                        “{clip(dim.quote, 110)}” <span className="text-caption text-muted tabular-nums">{at(dim.at)}</span>
                      </>
                    ) : (
                      dim.note
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </Card>

          <Card as="section" aria-labelledby="cv-h" data-testid="inconsistencies">
            <h2 id="cv-h" className={H2}>
              What you said vs your CV
            </h2>
            {sc.inconsistencies.length === 0 ? (
              <p className="mt-3 flex items-center gap-2 text-body text-fg">
                <Icon name="check_circle" className="icon-md text-good-fg" /> Everything you said matched your CV.
              </p>
            ) : (
              <>
                <ul className="mt-4 grid gap-4">
                  {sc.inconsistencies.map((x, i) => (
                    <li key={i} className="grid gap-3 border-t border-line pt-4 first:border-t-0 first:pt-0">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-field bg-card-2 p-4">
                          <p className="text-caption font-semibold text-muted">You said · {at(x.at)}</p>
                          <p className="mt-1 text-body text-fg">“{clip(x.said, 220)}”</p>
                        </div>
                        <div className="rounded-field bg-card-2 p-4">
                          <p className="text-caption font-semibold text-muted">Your CV says</p>
                          <p className="mt-1 text-body text-fg">“{clip(x.cv, 220)}”</p>
                        </div>
                      </div>
                      <p className="flex items-start gap-2 text-body text-fg">
                        <Icon name="lightbulb" className="icon-md mt-px shrink-0 text-muted" />
                        {x.fix}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  <ButtonLink href={stepHref(jobId, "resume")} variant="secondary" size="sm" iconRight="arrow_forward">
                    Fix it on your resume
                  </ButtonLink>
                </div>
              </>
            )}
          </Card>

          <Card as="section" aria-labelledby="moments-h" data-testid="directors-cut">
            <h2 id="moments-h" className={H2}>
              Key moments
            </h2>
            <p className="mt-1 text-body text-muted">Stronger versions use only facts you gave.</p>
            {!d.strongest && !d.weakest && sc.directorsCut.length === 0 ? (
              <p className="mt-4 text-body text-fg">Answer a few more questions next time and we&apos;ll pull out your key moments.</p>
            ) : (
              <ul className="mt-4 grid">
                {d.weakest && (
                  <li className="border-t border-line py-4">
                    <p className="text-caption font-semibold text-muted">Weakest answer · {at(d.weakest.at)}</p>
                    <p className="mt-1 text-body text-fg">“{clip(d.weakest.text, 200)}”</p>
                    {sc.topFixes[0]?.why && <p className="mt-2 text-body text-fg-strong">{sc.topFixes[0].why}</p>}
                  </li>
                )}
                {sc.directorsCut.map((c, i) => (
                  <li key={i} className="border-t border-line py-4">
                    <p className="text-caption font-semibold text-muted">
                      Stronger take · {at(c.at)}
                      {c.question && <> · {clip(c.question, 70)}</>}
                    </p>
                    <p className="mt-1 text-body text-muted line-through">“{clip(c.before, 200)}”</p>
                    <p className="mt-2 text-body-l font-semibold text-fg-strong">“{c.after}”</p>
                    <p className="mt-1 text-body text-fg">{c.note}</p>
                    <StitchCopy className={buttonClasses("secondary", "sm", "mt-3")} text={c.after} label="Copy the stronger take">
                      <Icon name="content_copy" className="icon-sm" />
                      <span>Copy</span>
                    </StitchCopy>
                  </li>
                ))}
                {d.strongest && (
                  <li className="border-t border-line pt-4">
                    <p className="text-caption font-semibold text-muted">Strongest answer · {at(d.strongest.at)}</p>
                    <p className="mt-1 text-body text-fg">“{clip(d.strongest.text, 200)}”</p>
                    <p className="mt-2 text-body text-fg-strong">Keep this one. Say it the same way in the real room.</p>
                  </li>
                )}
              </ul>
            )}
          </Card>
        </div>

        <aside aria-label="Your receipt" className="flex flex-col gap-3 lg:sticky lg:top-6">
          <Receipt round={`ROUND ${round} · ${company}`} lines={receiptLines} overall={sc.overall} verdict={sc.verdict} archetype={sc.archetype} code={code} />
          <ReceiptActions data={{ round: `Round ${round} ${roundName}`, lines: receiptLines, overall: sc.overall, verdict: sc.verdict, archetype: sc.archetype, code, company }} />
        </aside>
      </div>

      <BottomBar jobId={jobId} step="scorecard" next={next} middle={<span>Round {round} done · 7 scores</span>} />
    </div>
  );
}
