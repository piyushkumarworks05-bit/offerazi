import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const navLink =
  "inline-flex min-h-tap items-center rounded-md px-2 text-sm font-semibold text-muted transition-colors hover:text-fg-strong";

/**
 * Public header: solid, 64px. Logo left; "Log in" + "Get started" right
 * (or "My prep" when signed in). Used on landing, upload, sign-up, log-in and legal pages.
 * `current` hides the link to the page you're already on. On the landing page "Get started"
 * is secondary, so the hero's "Upload your CV" stays the one primary button.
 */
export function PublicHeader({
  signedIn = false,
  current,
  right,
}: {
  signedIn?: boolean;
  current?: "login" | "start" | "signup" | "landing";
  right?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-bg">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-2 px-page sm:gap-4">
        <Logo size="sm" />
        {right ?? (
          <nav aria-label="Account" className="flex items-center gap-1 sm:gap-4">
            {signedIn ? (
              <ButtonLink href="/app" variant="secondary" size="sm">
                My prep
              </ButtonLink>
            ) : (
              <>
                {current !== "login" && (
                  <Link href="/login" className={navLink}>
                    Log in
                  </Link>
                )}
                {current !== "start" && current !== "signup" && (
                  <ButtonLink href="/start" variant={current === "login" || current === "landing" ? "secondary" : "primary"} size="sm">
                    Get started
                  </ButtonLink>
                )}
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

/** Plain public footer: name, then Privacy and Terms. */
export function PublicFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("w-full border-t border-line bg-bg", className)}>
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-6 gap-y-1 px-page py-3">
        <p className="text-sm text-muted">© Offerazi. Interview prep for one job at a time.</p>
        <nav aria-label="Legal" className="flex items-center gap-2">
          <Link href="/privacy" className={navLink}>
            Privacy
          </Link>
          <Link href="/terms" className={navLink}>
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export function PublicPage({
  children,
  right,
  footer = true,
  signedIn,
  current,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
  footer?: boolean;
  signedIn?: boolean;
  current?: "login" | "start" | "signup" | "landing";
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg font-sans text-fg">
      <PublicHeader right={right} signedIn={signedIn} current={current} />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      {footer && <PublicFooter />}
    </div>
  );
}
