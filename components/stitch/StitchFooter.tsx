import Link from "next/link";

/** Public footer, copied exactly from Stitch 05-upload. */
export function StitchFooter() {
  return (
    <footer className="w-full border-t border-border-dark bg-ink py-3">
      <div className="max-w-content mx-auto px-page flex flex-col md:flex-row items-center justify-between gap-2">
        <p className="font-label-caps text-label-caps tracking-caps text-on-surface-variant uppercase text-center md:text-left">
          OFFERAZI • NO CANDIDATES WERE HARMED IN THE MAKING OF THIS PREP
        </p>
        <div className="flex items-center gap-space-md">
          <Link className="inline-flex min-h-tap items-center font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="/privacy">
            Privacy
          </Link>
          <Link className="inline-flex min-h-tap items-center font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="/terms">
            Terms
          </Link>
          <Link className="inline-flex min-h-tap items-center font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="/#faq">
            Help
          </Link>
        </div>
      </div>
    </footer>
  );
}
