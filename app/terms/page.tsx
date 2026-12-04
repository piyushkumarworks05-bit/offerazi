import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="22 November 2026"
      sections={[
        { h: "What Offerazi is", p: "Offerazi helps you prepare for a specific job interview: a tailored resume, a company brief, likely questions, practice feedback and mock interviews. It is a preparation tool. It is not used during your real interview." },
        { h: "Your account", p: "You're responsible for keeping your password safe and for what happens in your account. Give us accurate details and keep them up to date." },
        { h: "Your content", p: "Your CV, answers and recordings stay yours. You give us permission to process them only to provide your prep. You can delete your account and all of your data at any time from Settings." },
        { h: "Honesty", p: "We never invent experience, numbers or employers for you, and you agree not to use Offerazi to misrepresent yourself to employers." },
        { h: "AI output", p: "Feedback and briefs are generated with AI and can be wrong. Check important facts yourself, especially anything about a company." },
        { h: "Payments", p: "Paid passes are not live yet. When they are, prices and refund rules will be shown clearly before you pay." },
      ]}
    />
  );
}
