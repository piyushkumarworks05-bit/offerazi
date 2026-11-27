import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Sunburst } from "@/components/ui/Sunburst";

/** Stitch public header: 72px ink bar, wordmark left, "Log in" + avatar circle right. */
export function PublicHeader({ right }: { right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-dark bg-ink">
      <div className="mx-auto flex h-topbar max-w-content items-center justify-between gap-4 px-page">
        <Logo />
        {right ?? (
          <nav aria-label="Account" className="flex items-center gap-space-md">
            <Link
              href="/login"
              className="inline-flex min-h-tap items-center rounded-md font-body-md text-body-md text-on-surface-variant transition-colors hover:text-on-surface"
            >
              Log in
            </Link>
            <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-primary">
              <span className="material-symbols-outlined icon-md text-on-primary">person</span>
            </span>
          </nav>
        )}
      </div>
    </header>
  );
}

/** Stitch public footer (from the upload screen). */
export function PublicFooter() {
  return (
    <footer className="relative w-full border-t border-border-dark bg-ink py-3">
      <div className="mx-auto flex max-w-content flex-col items-center justify-between gap-2 px-page md:flex-row">
        <p className="text-center font-label-caps text-label-caps uppercase tracking-caps text-on-surface-variant md:text-left">
          OFFERAZI • NO CANDIDATES WERE HARMED IN THE MAKING OF THIS PREP
        </p>
        <div className="flex items-center gap-space-md">
          <Link href="/privacy" className="inline-flex min-h-tap items-center font-body-sm text-body-sm text-on-surface-variant transition-colors hover:text-on-surface">
            Privacy
          </Link>
          <Link href="/terms" className="inline-flex min-h-tap items-center font-body-sm text-body-sm text-on-surface-variant transition-colors hover:text-on-surface">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function PublicPage({
  children,
  right,
  footer = true,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
  footer?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-ink font-body-md text-body-md text-on-surface">
      <PublicHeader right={right} />
      <main id="main" className="relative flex flex-1 flex-col overflow-hidden">
        <Sunburst />
        <div className="relative z-10 flex flex-1 flex-col">{children}</div>
      </main>
      {footer && <PublicFooter />}
    </div>
  );
}
