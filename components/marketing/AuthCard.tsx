import { Card } from "@/components/ui/Card";
import { PublicPage } from "./PublicHeader";

/** Log in, forgot and reset password: the public header, then one centred card. */
export function AuthCard({ children, current }: { children: React.ReactNode; current?: "login" }) {
  return (
    <PublicPage current={current}>
      <div className="flex flex-1 items-start justify-center px-page py-10 sm:items-center sm:py-16">
        <Card pad="lg" className="w-full max-w-md max-sm:p-6">
          {children}
        </Card>
      </div>
    </PublicPage>
  );
}

/** The H1 + one plain line every auth card opens with. */
export function AuthTitle({ title, sub }: { title: React.ReactNode; sub: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-h1 text-balance text-fg-strong uppercase">{title}</h1>
      <p className="mt-2 text-body text-pretty text-muted">{sub}</p>
    </div>
  );
}
