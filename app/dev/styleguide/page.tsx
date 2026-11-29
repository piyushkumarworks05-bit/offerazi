import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NaishaFeed from "@/app/app/jobs/[jobId]/room/NaishaFeed";

/**
 * Hidden design-system reference (polish pass, Step 2).
 * Only available in development (`npm run dev` → /dev/styleguide). Not linked anywhere.
 * Everything here uses ONLY the design-system tokens from app/theme.css.
 */
export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const TYPE = [
  { cls: "font-display text-display uppercase", name: "Display", spec: "Anton · 88/88 · mobile 52/52 · +0.01em", use: "One per marketing/hero screen" },
  { cls: "font-display text-h1 uppercase", name: "H1", spec: "Anton · 48/52 · mobile 36/40 · +0.01em", use: "Page title, one per page" },
  { cls: "font-display text-h2 uppercase", name: "H2", spec: "Anton · 32/36 · mobile 28/32 · +0.01em", use: "Section and card-group titles" },
  { cls: "font-sans text-h3", name: "H3", spec: "Sora 700 · 20/28 · mobile 18/24 · −0.01em", use: "Card titles, panel titles" },
  { cls: "font-sans text-body-l", name: "Body-L", spec: "Sora 400 · 16/24", use: "Lead text, inputs, button L" },
  { cls: "font-sans text-body", name: "Body", spec: "Sora 400 · 14/20", use: "Default UI and card text, button M" },
  { cls: "font-sans text-caption", name: "Caption", spec: "Sora 500 · 12/16 (+0.08em in caps)", use: "Meta, labels, stickers, button S" },
];

const SPACE = [4, 8, 12, 16, 24, 32, 48, 64, 96];
const SPACE_RULES: Record<number, string> = {
  4: "icon ↔ text, tight caps",
  8: "label ↔ field, chip gaps",
  12: "inside small controls",
  16: "inside cards (mobile), list rows",
  24: "card padding, grid gutter",
  32: "between groups in a section",
  48: "between sections",
  64: "page top / hero spacing",
  96: "landing section rhythm",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-12">
      <h2 className="font-display text-h2 uppercase text-fg-strong">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Btn({ size, children, variant = "primary" }: { size: "sm" | "md" | "lg"; children: React.ReactNode; variant?: "primary" | "secondary" }) {
  const sizes = {
    sm: "h-control-sm px-3 text-caption font-semibold tap-target",
    md: "h-control-md px-6 text-body font-semibold",
    lg: "h-control-lg px-8 text-body-l font-bold",
  }[size];
  const look =
    variant === "primary"
      ? "bg-lime text-on-accent shadow-pop hover:-translate-y-0.5 active:translate-y-0"
      : "border border-line bg-card-2 text-fg-strong hover:bg-card-3";
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-control transition duration-fast ease-standard ${sizes} ${look}`}
    >
      {children}
    </button>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto max-w-content px-page py-16">
      <p className="text-caption uppercase tracking-caps text-lime-fg">Internal · not linked</p>
      <h1 className="mt-2 font-display text-h1 uppercase text-fg-strong">Offerazi design system</h1>
      <p className="mt-4 max-w-reading text-body-l text-muted">
        One scale for type, spacing, layout, components and motion. Colours and fonts are unchanged from Stitch. Every new or
        cleaned-up screen uses only what is on this page.
      </p>

      <div className="mt-12 flex flex-col gap-12">
        <Section title="Interview room · Naisha feed">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="aspect-video overflow-hidden rounded-2xl border border-ink-border"><NaishaFeed speaking={false} /></div>
            <div className="aspect-video overflow-hidden rounded-2xl border border-ink-border"><NaishaFeed speaking /></div>
          </div>
        </Section>
        <Section title="Type · 7 sizes">
          <div className="flex flex-col gap-6">
            {TYPE.map((t) => (
              <div key={t.name} className="grid gap-2 md:grid-cols-[160px_1fr] md:gap-6">
                <div>
                  <p className="text-caption uppercase tracking-caps text-lime-fg">{t.name}</p>
                  <p className="mt-1 text-caption text-muted">{t.spec}</p>
                  <p className="text-caption text-muted">{t.use}</p>
                </div>
                <p className={`${t.cls} text-fg-strong`}>Lights. Camera. Hired.</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Spacing · 4/8 grid">
          <div className="flex flex-col gap-3">
            {SPACE.map((s) => (
              <div key={s} className="grid grid-cols-[48px_96px_1fr] items-center gap-4">
                <span className="text-caption text-fg-strong">{s}px</span>
                <span className="h-4 rounded-tag bg-lime" style={{ width: s }} />
                <span className="text-caption text-muted">{SPACE_RULES[s]}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Layout">
          <ul className="grid gap-4 text-body text-fg md:grid-cols-2">
            <li className="rounded-card border border-line bg-card p-6"><b className="text-fg-strong">Content max width</b> 1200px (max-w-content)</li>
            <li className="rounded-card border border-line bg-card p-6"><b className="text-fg-strong">Reading width</b> 720px (max-w-reading) · forms 480px (max-w-form)</li>
            <li className="rounded-card border border-line bg-card p-6"><b className="text-fg-strong">Page gutter</b> 24px desktop / 16px mobile (px-page)</li>
            <li className="rounded-card border border-line bg-card p-6"><b className="text-fg-strong">Grid</b> 12 columns, 24px gutter (gap-6) · 16px on mobile (gap-4)</li>
            <li className="rounded-card border border-line bg-card p-6"><b className="text-fg-strong">Sidebar</b> 256px (w-sidebar) · slide-out menu under 1024px</li>
            <li className="rounded-card border border-line bg-card p-6"><b className="text-fg-strong">Top bar</b> 64px (h-topbar) · one left edge: sidebar + gutter</li>
          </ul>
        </Section>

        <Section title="Buttons · S / M / L">
          <div className="flex flex-wrap items-center gap-4">
            <Btn size="sm">Small 36</Btn>
            <Btn size="md">Medium 44</Btn>
            <Btn size="lg">Large 56</Btn>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Btn size="sm" variant="secondary">Small 36</Btn>
            <Btn size="md" variant="secondary">Medium 44</Btn>
            <Btn size="lg" variant="secondary">Large 56</Btn>
          </div>
          <p className="mt-4 text-caption text-muted">Pill shape for every button. S keeps a 44px invisible hit area. One L per page.</p>
        </Section>

        <Section title="Inputs">
          <div className="grid max-w-form gap-6">
            <div>
              <label htmlFor="sg-email" className="text-caption uppercase tracking-caps text-fg">Work email</label>
              <input
                id="sg-email"
                type="email"
                placeholder="name@company.com"
                className="mt-2 h-field w-full rounded-field border border-line bg-surface px-4 text-body-l text-fg-strong transition-colors duration-fast ease-standard focus:border-lime"
              />
            </div>
            <div>
              <label htmlFor="sg-jd" className="text-caption uppercase tracking-caps text-fg">Job description</label>
              <textarea
                id="sg-jd"
                rows={4}
                placeholder="Paste the full JD."
                className="mt-2 w-full rounded-field border border-line bg-surface px-4 py-3 text-body-l text-fg-strong"
              />
              <p className="mt-2 text-caption text-danger">Kind error message sits here, 8px under the field.</p>
            </div>
          </div>
          <p className="mt-4 text-caption text-muted">48px tall · 12px radius · 16px text (no iOS zoom) · label above, 8px gap.</p>
        </Section>

        <Section title="Chips & tags">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="tap-target h-chip rounded-control bg-lime px-3 text-caption font-semibold text-on-accent">All 40</button>
            <button type="button" className="tap-target h-chip rounded-control border border-line bg-card-2 px-3 text-caption font-semibold text-fg">Role 12</button>
            <button type="button" className="tap-target h-chip rounded-control border border-line bg-card-2 px-3 text-caption font-semibold text-fg">Behavioural 10</button>
            <span className="ml-4 inline-flex h-tag items-center rounded-tag bg-gold px-2 text-caption font-bold uppercase tracking-caps text-on-accent">Sticker</span>
            <span className="inline-flex h-tag items-center rounded-tag bg-pink px-2 text-caption font-bold uppercase tracking-caps text-on-accent">Must-have</span>
          </div>
          <p className="mt-4 text-caption text-muted">Clickable chip: 32px pill, 44px hit area. Tag/sticker: 24px, 6px radius, not clickable.</p>
        </Section>

        <Section title="Cards">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-card border border-line bg-card p-4 md:p-6">
              <p className="text-caption uppercase tracking-caps text-muted">Dark card</p>
              <h3 className="mt-2 text-h3 text-fg-strong">Card title</h3>
              <p className="mt-2 text-body text-fg">16px radius · 24px padding (16 on mobile) · 16px between parts.</p>
            </div>
            <div className="rounded-ticket bg-paper p-4 text-on-paper shadow-ticket md:p-6">
              <p className="text-caption uppercase tracking-caps text-on-paper-muted">Paper ticket</p>
              <h3 className="mt-2 text-h3">Ticket title</h3>
              <p className="mt-2 text-body">20px radius · same padding · same gaps.</p>
            </div>
            <div className="rounded-card bg-violet p-4 text-on-accent shadow-pop-lg md:p-6">
              <p className="text-caption uppercase tracking-caps">Pop card</p>
              <h3 className="mt-2 text-h3">Accent title</h3>
              <p className="mt-2 text-body">Cards in one row share one height.</p>
            </div>
          </div>
        </Section>

        <Section title="Icons · 16 / 20 / 24">
          <div className="flex items-end gap-8 text-fg-strong">
            {(["icon-sm", "icon-md", "icon-lg"] as const).map((c, i) => (
              <div key={c} className="flex flex-col items-center gap-2">
                <span className={`material-symbols-outlined ${c}`} aria-hidden="true">movie</span>
                <span className="text-caption text-muted">{[16, 20, 24][i]}px</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-caption text-muted">16 inside S buttons and chips · 20 in M buttons and nav · 24 for standalone icon buttons (44px box).</p>
        </Section>

        <Section title="Motion">
          <div className="flex flex-wrap gap-4">
            {[
              ["duration-fast", "150ms · press, hover, colour"],
              ["duration-base", "250ms · toggles, fades"],
              ["duration-slow", "400ms · panels, reveals"],
              ["motion-spring", "500ms spring · menus, sheets"],
            ].map(([cls, label]) => (
              <button
                key={cls}
                type="button"
                className={`group h-control-md rounded-control border border-line bg-card-2 px-6 text-body text-fg transition ease-standard hover:bg-lime hover:text-on-accent ${cls}`}
              >
                <span className={`inline-block transition-transform ease-standard group-hover:translate-x-1 ${cls}`}>{label}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-caption text-muted">
            One curve (ease-standard) · no bounce unless the user flicked something · reduced motion turns movement off and keeps colour feedback.
          </p>
        </Section>
      </div>
    </main>
  );
}
