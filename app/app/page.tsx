import { redirect } from "next/navigation";
import { getViewer } from "@/lib/data";

/** /app → the latest job (or its onboarding), or Add a job when there are none. */
export default async function AppIndex() {
  const { jobs } = await getViewer("/app");
  const latest = jobs[0];
  if (!latest) redirect("/app/new");
  redirect(latest.status === "onboarding" ? `/onboarding/${latest.id}` : `/app/jobs/${latest.id}/overview`);
}
