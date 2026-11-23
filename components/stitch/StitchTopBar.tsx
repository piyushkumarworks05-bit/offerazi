import Link from "next/link";

/**
 * Public top bar, copied exactly from Stitch 03-login / 05-upload.
 * Signed-in visitors see "My prep" (to /app) instead of "Log in".
 */
export function StitchTopBar({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="fixed top-0 w-full z-50 bg-ink border-b border-border-dark">
      <div className="h-[72px] max-w-[1440px] mx-auto px-margin flex items-center justify-between">
        <Link className="flex items-center gap-space-xs" href="/" aria-label="Offerazi home">
          <span className="font-headline-md text-headline-md tracking-wider text-primary uppercase">OFFERAZI</span>
          <span aria-hidden className="material-symbols-outlined text-lime text-[20px] select-none">auto_awesome</span>
        </Link>
        <nav className="flex items-center gap-space-md">
          <Link className="font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href={signedIn ? "/app" : "/login"}>
            {signedIn ? "My prep" : "Log in"}
          </Link>
          <div aria-hidden className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
