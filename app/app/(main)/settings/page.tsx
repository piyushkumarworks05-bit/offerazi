import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LOOK_COOKIE, MODE_COOKIE, parseLook, parseMode } from "@/lib/look";
import { PageHeader } from "@/components/app/PageHeader";
import { getViewer } from "@/lib/data";
import { SettingsForms } from "./SettingsForms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user, profile } = await getViewer("/app/settings");
  const jar = await cookies();
  const look = parseLook(jar.get(LOOK_COOKIE)?.value);
  const mode = parseMode(jar.get(MODE_COOKIE)?.value);
  const phone = profile.phone?.replace(/^\+91/, "") ?? "";
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Your account" title="Settings" sub="Your details, your look, your password, and your data." />
      <SettingsForms email={user.email ?? ""} fullName={profile.full_name ?? ""} phone={phone} look={look} mode={mode} />
    </div>
  );
}
