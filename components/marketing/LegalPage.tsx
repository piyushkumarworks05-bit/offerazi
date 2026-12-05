import { PublicPage } from "./PublicHeader";
import { Chip } from "@/components/ui/Chip";

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string }[] }) {
  return (
    <PublicPage>
      <article className="mx-auto w-full min-w-0 max-w-3xl px-page py-16">
        <Chip tone="gold">Placeholder • final legal text coming before launch</Chip>
        <h1 className="mt-4 font-display text-h1 text-balance text-fg-strong uppercase [overflow-wrap:anywhere]">{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated {updated}</p>
        <div className="mt-12 space-y-8">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-pop text-lg font-bold text-fg-strong">{s.h}</h2>
              <p className="mt-2 leading-relaxed">{s.p}</p>
            </section>
          ))}
        </div>
      </article>
    </PublicPage>
  );
}
