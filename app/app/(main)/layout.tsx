import { AppChrome } from "@/components/app/AppChrome";
import { getViewer, toChromeJobs } from "@/lib/data";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const { profile, jobs } = await getViewer("/app");
  return (
    <AppChrome userName={profile.full_name || "Star"} jobs={toChromeJobs(jobs)} current={null}>
      {children}
    </AppChrome>
  );
}
