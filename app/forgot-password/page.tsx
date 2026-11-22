import type { Metadata } from "next";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { AuthCard } from "@/components/marketing/AuthCard";
import { ForgotForm } from "./ForgotForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <PublicPage>
      <AuthCard sticker="★ Happens to the best">
        <ForgotForm />
      </AuthCard>
    </PublicPage>
  );
}
