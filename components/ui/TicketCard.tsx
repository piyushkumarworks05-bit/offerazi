import { cn } from "@/lib/cn";

/**
 * Paper film-ticket card with side notches and an optional tear-off stub.
 * Used for the signup ticket, the Overview box-office ticket, and stat stubs.
 */
export function TicketCard({
  children,
  stub,
  className,
  stubClassName,
  tone = "paper",
}: {
  children: React.ReactNode;
  stub?: React.ReactNode;
  className?: string;
  stubClassName?: string;
  tone?: "paper" | "dark";
}) {
  const body = tone === "paper" ? "bg-paper text-on-paper" : "bg-card text-fg border border-line";
  return (
    <div className={cn("flex flex-col shadow-[var(--shadow-ticket)] md:flex-row", className)}>
      <div className={cn("ticket-notch-x relative min-w-0 flex-1 rounded-ticket p-6 sm:p-8", body)}>{children}</div>
      {stub && (
        <div
          className={cn(
            "ticket-notch-x relative rounded-ticket border-t-2 border-dashed p-6 md:w-72 md:border-t-0 md:border-l-2",
            tone === "paper" ? "border-paper-line bg-paper-2 text-on-paper" : "border-line bg-card-2 text-fg",
            stubClassName,
          )}
        >
          {stub}
        </div>
      )}
    </div>
  );
}

/** Small stat stub (e.g. "ATS MATCH 62 → 88"). */
export function StatStub({
  label,
  value,
  sub,
  tone = "lime",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  tone?: "lime" | "pink" | "gold" | "violet" | "sky";
}) {
  const accent = { lime: "bg-lime", pink: "bg-pink", gold: "bg-gold", violet: "bg-violet", sky: "bg-sky" }[tone];
  return (
    <div className="ticket-notch-x relative overflow-hidden rounded-card bg-paper p-4 text-on-paper">
      <span className={cn("absolute inset-y-0 left-0 w-2", accent)} aria-hidden />
      <p className="pl-2 font-mono text-[10px] font-bold uppercase tracking-widest text-on-paper-muted">{label}</p>
      <p className="pl-2 font-display text-3xl leading-tight">{value}</p>
      {sub && <p className="pl-2 text-xs text-on-paper-muted">{sub}</p>}
    </div>
  );
}
