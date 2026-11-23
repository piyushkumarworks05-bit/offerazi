import type { Metadata } from "next";
import { AuthCard } from "@/components/marketing/AuthCard";
import { ForgotForm } from "./ForgotForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
      <AuthCard>
        <ForgotForm />
      </AuthCard>
  );
}
