import { Sticker } from "@/components/ui/Sticker";
import { Icon } from "@/components/ui/Icon";

/** Dark box-office ticket card used by login / forgot / reset password. */
export function AuthCard({ children, sticker = "★ Backstage pass" }: { children: React.ReactNode; sticker?: string }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-20">
      <div className="relative">
        <Sticker tone="pink" rotate={6} className="absolute -top-4 right-2 z-10">
          {sticker}
        </Sticker>
        <div className="overflow-hidden rounded-ticket border-2 border-black bg-card shadow-[var(--shadow-ticket)]">
          <div className="flex items-center justify-between border-b border-line px-6 py-3 font-mono text-[11px] font-bold text-muted">
            <span>
              <span className="text-lime">●</span> CANDIDATE PORTAL
            </span>
            <span>STAGE-04 • ROLLING</span>
          </div>
          <div className="p-6 sm:p-8">{children}</div>
          <div className="ticket-notch-x flex items-center justify-between border-t-2 border-dashed border-line bg-card-2 px-6 py-4">
            <div className="barcode h-8 w-24 text-muted" aria-hidden />
            <p className="flex items-center gap-1 text-right font-mono text-[10px] font-bold text-muted">
              <Icon name="encrypted" className="text-lime" /> ENCRYPTED ADMISSION
            </p>
          </div>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-muted">★ No candidates were ghosted in the making of this prep. ★</p>
    </div>
  );
}
