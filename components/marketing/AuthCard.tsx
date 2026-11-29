import { Barcode } from "@/components/ui/Barcode";
import { Sunburst } from "@/components/ui/Sunburst";
import { StitchTopBar } from "@/components/stitch/StitchTopBar";

/**
 * The whole Stitch 03-login page (top bar, sunburst, box-office ticket card, footnote), copied exactly.
 * The card body (log in / forgot / reset form) is passed in as children.
 * Stitch's "STANDARD / ERROR / FORGOT" pill bar is a design-preview control, so it is left out.
 */
export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="s03 bg-ink font-body-md text-on-surface antialiased">
      <StitchTopBar />
      <main id="main" className="w-full pt-topbar bg-ink min-h-[calc(100vh-var(--spacing-topbar))] flex flex-col justify-between">
        <div className="flex flex-col w-full relative overflow-hidden py-12 items-center justify-center min-h-[calc(100vh-var(--spacing-topbar))]">
          <Sunburst />
          {/* MAIN CARD CONTAINER */}
          <div className="relative z-10 w-full max-w-[calc(var(--container-form)+2rem)] px-4">
            <div className="absolute -top-5 right-1 z-30 transform rotate-3 transition-transform hover:scale-105 select-none">
              <div className="bg-pink-deep text-paper-fg font-sticker-label text-sticker-label px-4 py-2 rounded shadow-[0_4px_0_0_var(--c-ink)] flex items-center gap-1">
                <span>★ BACKSTAGE PASS</span>
              </div>
            </div>
            <div className="w-full bg-surface-container-low rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-base ease-standard hover:-translate-y-2 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)]">
              <div className="bg-surface-container px-6 pt-6 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-lime animate-pulse"></span>
                  <span className="font-label-caps text-label-caps text-lime-fg tracking-caps uppercase">● CANDIDATE PORTAL</span>
                </div>
                <div className="flex items-center gap-2 font-label-caps text-label-caps text-on-surface-variant">
                  <span>STAGE-04</span>
                  <span>•</span>
                  <span className="text-gold-fg">ROLLING</span>
                </div>
              </div>
              <div className="p-6 sm:p-12 flex flex-col">{children}</div>
              <div className="relative w-full h-4 bg-surface-container-low flex items-center justify-between px-2 overflow-hidden">
                <div className="w-6 h-6 rounded-full bg-ink -ml-5 shadow-inner"></div>
                <div className="flex-1 border-t-2 border-dashed border-border-dark mx-2 opacity-60"></div>
                <div className="w-6 h-6 rounded-full bg-ink -mr-5 shadow-inner"></div>
              </div>
              <div className="bg-surface-container p-6 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
                <div className="flex flex-col items-start gap-1">
                  <Barcode />
                  <span className="font-label-caps text-xs text-on-surface-variant tracking-caps">OFFR-2025-TK2 // SCRIPT-ID: 884-AX</span>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-lime-fg">
                    <span className="material-symbols-outlined icon-sm">encrypted</span>
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="font-label-caps text-label-caps text-paper-fg">ENCRYPTED ADMISSION</span>
                    <span className="font-body-sm text-xs text-on-surface-variant leading-tight">Zero recruiter surveillance</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 text-center px-4 select-none">
            <p className="font-body-sm text-body-sm text-on-surface-variant/80 tracking-wide">
              ★ No candidates were ghosted or harmed in the making of this interview preparation. ★
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
