import { redirect } from "next/navigation";

export default async function JobIndex({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  redirect(`/app/jobs/${jobId}/overview`);
}
