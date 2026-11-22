import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function PublicHeader({ right }: { right?: React.ReactNode }) {
  return (
    <header className="relative z-10 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        {right ?? (
          <Link href="/login" className="rounded-md px-3 py-2 text-sm font-semibold hover:text-lime">
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}

export function PublicPage({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-bg">
      <div className="sunburst pointer-events-none fixed inset-0 opacity-40" aria-hidden />
      <PublicHeader right={right} />
      <main id="main" className="relative flex-1">
        {children}
      </main>
      <footer className="relative border-t border-line px-4 py-6 text-center text-xs text-muted">
        <p>Offerazi • No candidates were harmed in the making of this prep</p>
        <p className="mt-2 space-x-4">
          <Link href="/privacy" className="hover:text-lime">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-lime">
            Terms
          </Link>
        </p>
      </footer>
    </div>
  );
}
