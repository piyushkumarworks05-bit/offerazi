import type { Metadata } from "next";
import { CopyButton } from "@/components/app/CopyButton";
import { MarkDone } from "@/components/app/MarkDone";
import { PageFooter } from "@/components/app/PageFooter";
import { PageHeader, SampleBanner } from "@/components/app/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { loadStep, stepTitle } from "@/lib/data";
import { SAMPLE_COMPANY, sampleCompany } from "@/lib/sample";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Company brief") };
}

const BAR: Record<string, string> = {
  lime: "bg-lime",
  sky: "bg-sky",
  gold: "bg-gold",
  pink: "bg-pink",
  violet: "bg-violet",
  orange: "bg-orange",
};

export default async function CompanyPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "company");
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        kicker={`Step 3 · Company brief · ${ctx.job.company_name}`}
        title="Know them cold"
        sub="Every fact has a source and a date. If we can't verify something, we say so."
        aside={<MarkDone jobId={jobId} step="company" done={ctx.progress.company === "done"} label="I've read it" doneLabel="Brief read" />}
      />
      <SampleBanner what={`a sample brief about ${SAMPLE_COMPANY}`} when={`in the next update, researched for ${ctx.job.company_name}`} />

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sampleCompany.sections.map((s) => (
          <article key={s.n} className="relative overflow-hidden rounded-card border border-line bg-card p-5 pl-7">
            <span className={`absolute inset-y-0 left-0 w-2 ${BAR[s.tone]}`} aria-hidden />
            <p className="font-mono text-[11px] font-bold text-muted">{s.n}</p>
            <h2 className="font-display text-2xl text-fg-strong uppercase">{s.title}</h2>
            {s.body ? (
              <>
                <p className="mt-2 text-sm">{s.body}</p>
                <p className="mt-3 flex items-center gap-1 font-mono text-[11px] text-muted">
                  <Icon name="link" className="text-[14px]" /> {s.source} · {sampleCompany.asOf}
                </p>
              </>
            ) : (
              <p className="mt-2 flex items-start gap-2 text-sm text-muted">
                <Icon name="help" /> Couldn&apos;t verify. We&apos;re not guessing.
              </p>
            )}
          </article>
        ))}
      </div>

      <section aria-labelledby="talking" className="mt-10 rounded-card border-2 border-black bg-lime p-6 text-on-accent shadow-[var(--shadow-pop)]">
        <h2 id="talking" className="font-display text-3xl uppercase">
          Talking points: you × them
        </h2>
        <ul className="mt-3 space-y-2">
          {sampleCompany.talkingPoints.map((t) => (
            <li key={t} className="flex items-start gap-2 text-sm">
              <Icon name="arrow_right_alt" /> {t}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ask" className="mt-10">
        <h2 id="ask" className="font-display text-3xl text-fg-strong uppercase">
          Ask the interviewer
        </h2>
        <ul className="mt-4 divide-y divide-line rounded-card border border-line bg-card">
          {sampleCompany.questionsToAsk.map((q) => (
            <li key={q} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <span>{q}</span>
              <CopyButton text={q} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="quiz" className="mt-10 flex flex-wrap items-center gap-4 rounded-card border border-dashed border-line p-5">
        <div className="flex-1">
          <h2 id="quiz" className="font-pop text-sm font-bold uppercase">
            Pop quiz: 5 questions on the brief <Chip className="ml-1">Soon</Chip>
          </h2>
          <p id="quiz-note" className="mt-1 text-sm text-muted">
            The quiz is built from your real brief, so it arrives with it in the next update.
          </p>
        </div>
        <Button variant="violet" icon="bolt" disabled aria-describedby="quiz-note">
          Start quiz
        </Button>
      </section>

      <PageFooter jobId={jobId} step="company" scorecardUnlocked={ctx.scorecardUnlocked} />
    </div>
  );
}
