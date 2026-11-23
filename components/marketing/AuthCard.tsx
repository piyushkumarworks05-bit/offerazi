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
      <main id="main" className="w-full pt-[72px] bg-ink min-h-[calc(100vh-72px)] flex flex-col justify-between">
        <div className="flex flex-col w-full relative overflow-hidden py- space-xl items-center justify-center min-h-[calc(100vh-72px)]">
          <Sunburst />
          {/* MAIN CARD CONTAINER */}
          <div className="relative z-10 w-full max-w-[520px] px-4">
            <div className="absolute -top-5 right-1 z-30 transform rotate-3 transition-transform hover:scale-105 select-none">
              <div className="bg-pink text-paper font-sticker-label text-sticker-label px-3.5 py-1.5 rounded shadow-[0_4px_0_0_#0F1210] flex items-center gap-1">
                <span>★ BACKSTAGE PASS</span>
              </div>
            </div>
            <div className="w-full bg-surface-container-low rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)]">
              <div className="bg-surface-container px-6 pt-5 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-lime animate-pulse"></span>
                  <span className="font-label-caps text-label-caps text-lime tracking-widest uppercase">● CANDIDATE PORTAL</span>
                </div>
                <div className="flex items-center gap-1.5 font-label-caps text-label-caps text-on-surface-variant">
                  <span>STAGE-04</span>
                  <span>•</span>
                  <span className="text-gold">ROLLING</span>
                </div>
              </div>
              <div className="p-8 sm:p-10 flex flex-col">{children}</div>
              <div className="relative w-full h-4 bg-surface-container-low flex items-center justify-between px-2 overflow-hidden">
                <div className="w-6 h-6 rounded-full bg-ink -ml-5 shadow-inner"></div>
                <div className="flex-1 border-t-2 border-dashed border-border-dark mx-2 opacity-60"></div>
                <div className="w-6 h-6 rounded-full bg-ink -mr-5 shadow-inner"></div>
              </div>
              <div className="bg-surface-container p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
                <div className="flex flex-col items-start gap-1">
                  <Barcode />
                  <span className="font-label-caps text-[9px] text-on-surface-variant tracking-widest">OFFR-2025-TK2 // SCRIPT-ID: 884-AX</span>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-lime">
                    <span className="material-symbols-outlined text-[16px]">encrypted</span>
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="font-label-caps text-label-caps text-paper">ENCRYPTED ADMISSION</span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant leading-tight">Zero recruiter surveillance</span>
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
