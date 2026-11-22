import type { Metadata } from "next";
import { MarkDone } from "@/components/app/MarkDone";
import { PageFooter } from "@/components/app/PageFooter";
import { PageHeader, SampleBanner } from "@/components/app/PageHeader";
import { StatStub } from "@/components/ui/TicketCard";
import { loadStep, stepTitle } from "@/lib/data";
import { sampleResume } from "@/lib/sample";
import { ResumeReview } from "./ResumeReview";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Résumé") };
}

export default async function ResumePage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "resume");
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        kicker={`Step 2 · ${ctx.job.role_title} · ${ctx.job.company_name}`}
        title="The final cut"
        sub="Your CV, re-edited for this job. Nothing invented: every change uses facts already in your CV."
        aside={<MarkDone jobId={jobId} step="resume" done={ctx.progress.resume === "done"} label="Looks good" doneLabel="Résumé done" />}
      />
      <SampleBanner what="a sample résumé edit" when="in the next update" />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {sampleResume.stats.map((s) => (
          <StatStub
            key={s.label}
            label={s.label}
            tone={s.tone}
            value={
              <>
                <span className="text-on-paper-muted">{s.before}</span> → {s.after}
                <span className="text-base">{s.unit}</span>
              </>
            }
            sub={s.note}
          />
        ))}
      </div>

      <ResumeReview />

      <section aria-label="Audit slip" className="mt-10 max-w-md rounded-card bg-paper p-5 font-mono text-sm text-on-paper">
        <p className="text-[10px] font-bold tracking-widest text-on-paper-muted uppercase">Audit slip</p>
        <dl className="mt-2 space-y-1">
          {sampleResume.audit.map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <dt>{k}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <PageFooter jobId={jobId} step="resume" scorecardUnlocked={ctx.scorecardUnlocked} />
    </div>
  );
}
