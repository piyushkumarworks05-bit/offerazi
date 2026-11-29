import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export function SiteFooter({ credits = false }: { credits?: boolean }) {
  return (
    <footer className="border-t border-line bg-sidebar px-4 py-12 sm:px-6">
      {credits && (
        <div className="mx-auto mb-12 max-w-md text-center font-mono text-sm">
          <p className="font-bold tracking-[0.3em] text-lime-fg">— CAST &amp; CREW —</p>
          <p className="mt-3">
            <span className="text-muted">Starring:</span> You (in your best form)
          </p>
          <p>
            <span className="text-muted">Interviewer:</span> Naisha
          </p>
          <p>
            <span className="text-muted">Produced by:</span> Offerazi Productions
          </p>
          <p className="mt-3 text-xs text-muted">No candidates were harmed in the making of this rehearsal.</p>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <Logo size="sm" />
          <p className="text-xs text-muted">© 2026 Offerazi. All rights reserved.</p>
        </div>
        <nav aria-label="Legal" className="flex gap-6 text-sm">
          <Link href="/privacy" className="text-muted hover:text-lime-fg">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-muted hover:text-lime-fg">
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  );
}
