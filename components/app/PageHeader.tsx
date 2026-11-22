import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";

export function PageHeader({
  kicker,
  title,
  sub,
  aside,
}: {
  kicker: React.ReactNode;
  title: React.ReactNode;
  sub?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0 max-w-3xl">
        <p className="font-mono text-[11px] font-bold tracking-widest text-muted uppercase">{kicker}</p>
        <h1 className="mt-2 font-display text-5xl leading-[0.95] text-fg-strong uppercase sm:text-6xl">{title}</h1>
        {sub && <p className="mt-3 text-fg">{sub}</p>}
      </div>
      {aside}
    </div>
  );
}

/** Honest banner on screens that still show sample content (Milestone 1). */
export function SampleBanner({ what, when }: { what: string; when: string }) {
  return (
    <div role="note" className="mt-6 flex items-start gap-3 rounded-field border-2 border-dashed border-gold bg-gold/10 p-4 text-sm">
      <Icon name="science" className="mt-0.5 text-gold" />
      <p>
        <Chip tone="gold" className="mr-2">
          Sample
        </Chip>
        This screen shows <span className="font-semibold">{what}</span> for a fictional company, Paisa Labs, so you can see how it works.
        Your real results arrive {when}.
      </p>
    </div>
  );
}
