import type { Metadata } from "next";
import { PageHeader } from "@/components/app/PageHeader";
import { getViewer } from "@/lib/data";
import { SettingsForms } from "./SettingsForms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user, profile } = await getViewer("/app/settings");
  const phone = profile.phone?.replace(/^\+91/, "") ?? "";
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader kicker="Your account" title="Settings" sub="Your details, your password, and your data." />
      <SettingsForms email={user.email ?? ""} fullName={profile.full_name ?? ""} phone={phone} />
    </div>
  );
}
