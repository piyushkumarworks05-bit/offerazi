import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="22 November 2026"
      sections={[
        { h: "What we collect", p: "Your name, email, optional phone number, the CV you upload, the job description and company website you give us, and the answers and transcripts from your practice." },
        { h: "How we use it", p: "Only to build and improve your prep for the job you added. We never sell your data and never publish your CV." },
        { h: "Where it's stored", p: "In our database and a private file store with row-level security, so only your account can read your data. AI processing happens on our servers; your data is not used to train public models." },
        { h: "Microphone", p: "Mock interviews are voice only. They ask for microphone access in your browser and never use your camera. Your spoken answers are turned into text for feedback." },
        { h: "Deleting your data", p: "Settings → Delete my account removes your jobs, files, results and account permanently." },
        { h: "Contact", p: "Questions about privacy? Contact details will be listed here before launch." },
      ]}
    />
  );
}
