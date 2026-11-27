import { PublicPage } from "./PublicHeader";
import { Chip } from "@/components/ui/Chip";

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string }[] }) {
  return (
    <PublicPage>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Chip tone="gold">Placeholder • final legal text coming before launch</Chip>
        <h1 className="mt-4 font-display text-6xl text-fg-strong uppercase">{title}</h1>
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
