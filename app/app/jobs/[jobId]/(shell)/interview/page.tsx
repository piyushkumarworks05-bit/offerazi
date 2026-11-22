import type { Metadata } from "next";
import { PageFooter } from "@/components/app/PageFooter";
import { PageHeader } from "@/components/app/PageHeader";
import { loadStep, stepTitle } from "@/lib/data";
import { PreCallCheck } from "./PreCallCheck";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Mock interview") };
}

function fmt(sec: number | null) {
  if (!sec) return "—";
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}

export default async function InterviewPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "interview");
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        kicker={`Step 5 · Mock interview · ${ctx.job.company_name}`}
        title="Lights. Camera. Naisha."
        sub="A voice mock interview with Naisha, your AI interviewer. Check your camera and mic, pick a round, and step in."
      />
      <PreCallCheck jobId={jobId} round1Done={ctx.round1Done} round2Done={ctx.round2Done} />

      <section aria-labelledby="history" className="mt-10">
        <h2 id="history" className="font-display text-3xl text-fg-strong uppercase">
          Past rounds
        </h2>
        {ctx.completedInterviews.length === 0 ? (
          <p className="mt-3 rounded-card border border-dashed border-line p-6 text-sm text-muted">No rounds yet. Your first one unlocks the Scorecard.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-card">
            {ctx.completedInterviews.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="font-semibold">Round {i.round}</span>
                <span className="text-muted">{fmt(i.duration_sec)}</span>
                <span className="text-muted">
                  {new Date(i.ended_at ?? i.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <PageFooter jobId={jobId} step="interview" scorecardUnlocked={ctx.scorecardUnlocked} />
    </div>
  );
}
