import type { Metadata } from "next";
import { requireActiveJob } from "@/lib/data";
import { Room } from "./Room";

type Props = { params: Promise<{ jobId: string }>; searchParams: Promise<{ round?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  const ctx = await requireActiveJob(jobId);
  return { title: `Interview room · ${ctx.job.company_name}` };
}

export default async function RoomPage({ params, searchParams }: Props) {
  const { jobId } = await params;
  const { round: r } = await searchParams;
  const ctx = await requireActiveJob(jobId);
  const round = r === "2" ? 2 : 1;
  return <Room jobId={jobId} round={round} company={ctx.job.company_name} role={ctx.job.role_title} firstName={(ctx.profile.full_name || "there").split(" ")[0]} />;
}
