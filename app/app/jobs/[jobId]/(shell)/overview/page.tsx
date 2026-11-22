import type { Metadata } from "next";
import Link from "next/link";
import { PageFooter } from "@/components/app/PageFooter";
import { SampleBanner } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Sticker } from "@/components/ui/Sticker";
import { TicketCard } from "@/components/ui/TicketCard";
import { loadStep, stepTitle } from "@/lib/data";
import { STEP_META, nextUnfinished, premiereLabel, stepHref } from "@/lib/steps";
import { sampleQuestions, sampleResume } from "@/lib/sample";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Overview") };
}

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  return "Evening";
}

export default async function OverviewPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "overview");
  const { job, readiness, progress, scorecardUnlocked } = ctx;
  const first = (ctx.profile.full_name || "Star").split(" ")[0];
  const next = nextUnfinished(progress, scorecardUnlocked);
  const premiere = premiereLabel(job.interview_date);
  const roundsDone = Number(ctx.round1Done) + Number(ctx.round2Done);
  const practised = sampleQuestions.filter((q) => q.practised).length;
  const ats = sampleResume.stats[0];

  const cards = [
    {
      tone: "bg-pink",
      icon: "warning",
      kicker: "Weak spots",
      value: String(sampleResume.missing.length),
      text: "JD skills your CV doesn't show yet.",
      href: stepHref(jobId, "resume"),
      cta: "Fix on Résumé",
      sample: true,
    },
    {
      tone: "bg-sky",
      icon: "fact_check",
      kicker: "ATS match",
      value: `${ats.after}`,
      text: `Up from ${ats.before} after tailoring.`,
      href: stepHref(jobId, "resume"),
      cta: "See the changes",
      sample: true,
    },
    {
      tone: "bg-gold",
      icon: "videocam",
      kicker: "Mock rounds",
      value: `${roundsDone}/2`,
      text: roundsDone === 0 ? "No rounds yet. Round 1 is 20 minutes." : roundsDone === 1 ? "One down. Round 2 is HR." : "Both rounds done. Retake any time.",
      href: stepHref(jobId, "interview"),
      cta: roundsDone === 0 ? "Start Round 1" : "Go to mock interview",
      sample: false,
    },
    {
      tone: "bg-lime",
      icon: "quiz",
      kicker: "Questions to expect",
      value: `${practised}/${sampleQuestions.length}`,
      text: "Likely questions for this role, practised so far.",
      href: stepHref(jobId, "questions"),
      cta: "Practise questions",
      sample: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <p className="font-mono text-[11px] font-bold tracking-widest text-muted uppercase">
        {job.role_title} · {job.company_name}
      </p>
      <h1 className="mt-2 font-display text-5xl leading-[0.95] text-fg-strong uppercase sm:text-6xl">
        {greeting()}, {first}.<br />
        <span className="text-lime">Cameras are on you.</span>
      </h1>

      <TicketCard
        className="mt-8"
        stub={
          <div className="flex h-full flex-col justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-widest text-on-paper-muted uppercase">Up next</p>
              <p className="mt-1 font-display text-3xl uppercase">{STEP_META[next].label}</p>
            </div>
            <ButtonLink href={stepHref(jobId, next)} variant="dark" iconRight="arrow_forward" className="w-full">
              Continue
            </ButtonLink>
          </div>
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-widest text-on-paper-muted uppercase">Readiness</p>
            <p className="font-display text-7xl leading-none" data-testid="overview-readiness">
              {readiness.percent}%
            </p>
          </div>
          {premiere && <Sticker tone="gold">{premiere}</Sticker>}
        </div>
        <div className="mt-4 h-4 overflow-hidden rounded-full border-2 border-black bg-paper-2" aria-hidden>
          <div className="h-full bg-lime" style={{ width: `${readiness.percent}%` }} />
        </div>
        <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
          {readiness.parts.map((p) => (
            <li key={p.key} className="flex items-center gap-2">
              <Icon name={p.done ? "check_circle" : "radio_button_unchecked"} fill={p.done} className={p.done ? "text-[#1f7a1f]" : "text-on-paper-muted"} />
              <span className={p.done ? "font-semibold" : ""}>{p.label}</span>
              <span className="ml-auto font-mono text-xs text-on-paper-muted">+{p.weight}%</span>
            </li>
          ))}
        </ul>
      </TicketCard>

      <section aria-labelledby="director" className="mt-8 rounded-card border-2 border-black bg-violet p-6 text-on-accent shadow-[var(--shadow-pop)]">
        <div className="flex flex-wrap items-center gap-2">
          <Icon name="campaign" />
          <h2 id="director" className="font-pop text-xs font-bold tracking-widest uppercase">
            The Director says
          </h2>
          <Chip tone="paper">Sample</Chip>
        </div>
        <p className="mt-3 font-display text-2xl leading-snug uppercase sm:text-3xl">
          “Your numbers are good. Your ownership is shaky. Say what <em>you</em> did, not what the team did.”
        </p>
      </section>

      <SampleBanner what="sample prep numbers" when="in the next update, when Offerazi reads your CV and the job" />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.kicker}
            href={c.href}
            className={`group flex flex-col rounded-card border-2 border-black p-5 text-on-accent shadow-[var(--shadow-pop)] transition-transform hover:-translate-y-0.5 ${c.tone}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-pop text-[11px] font-bold tracking-widest uppercase">
                <Icon name={c.icon} /> {c.kicker}
              </span>
              {c.sample && <Chip tone="paper">Sample</Chip>}
            </div>
            <p className="mt-3 font-display text-5xl leading-none">{c.value}</p>
            <p className="mt-2 flex-1 text-sm">{c.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold underline-offset-4 group-hover:underline">
              {c.cta} <Icon name="arrow_forward" />
            </span>
          </Link>
        ))}
      </div>

      <PageFooter jobId={jobId} step="overview" scorecardUnlocked={scorecardUnlocked} />
    </div>
  );
}
