import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LiveComponents } from "./LiveComponents";
import { Frame, OverviewAfter, QuestionsAfter, ScorecardAfter, Wordmark } from "./Mockups";

/**
 * STEP 2 redesign plan (proposal, waiting for "go").
 * Only available in development (`npm run dev` → /dev/styleguide). Not linked anywhere.
 */
export const metadata: Metadata = {
  title: "Styleguide · Step 2 plan",
  robots: { index: false, follow: false },
};

/* ---------- 1. Design system ---------- */

const TYPE = [
  { name: "Display", font: "font-anton uppercase", px: 88, lh: 88, spec: "Anton · 88/88 · 52/52 on mobile", use: "Landing hero only. One per page." },
  { name: "H1", font: "font-anton uppercase", px: 40, lh: 44, spec: "Anton · 40/44 · 32/36 on mobile", use: "Page title. The filmi line lives here." },
  { name: "H2", font: "font-sora font-bold", px: 24, lh: 32, spec: "Sora 700 · 24/32", use: "Card and section titles. Plain words." },
  { name: "H3", font: "font-sora font-semibold", px: 18, lh: 26, spec: "Sora 600 · 18/26", use: "Sub-sections, list titles." },
  { name: "Body L", font: "font-sora", px: 16, lh: 24, spec: "Sora 400 · 16/24", use: "Lead text, inputs, large buttons." },
  { name: "Body", font: "font-sora", px: 14, lh: 20, spec: "Sora 400 · 14/20", use: "Default UI text, buttons, labels." },
  { name: "Caption", font: "font-sora font-medium", px: 12, lh: 16, spec: "Sora 500 · 12/16", use: "Meta, hints, eyebrows. Sentence case." },
  { name: "Number", font: "font-unbounded font-bold tabular-nums", px: 48, lh: 52, spec: "Unbounded 700 · 64 / 48 / 24, tabular", use: "Scores and stats only, plus the logo." },
];

const SPACE: [number, string][] = [
  [4, "icon to its text"],
  [8, "label to field, chip gaps"],
  [12, "inside small controls, list row padding"],
  [16, "between related items in a card"],
  [24, "card padding, grid gutter"],
  [32, "page padding, between header and content"],
  [48, "between page sections"],
  [64, "landing section rhythm"],
];

const COLOURS: { name: string; v: string; use: string; text?: boolean }[] = [
  { name: "Ink", v: "--c-bg", use: "Page background." },
  { name: "Card", v: "--c-card", use: "Every card, the top bar, the reading pane. Solid, never glass." },
  { name: "Line", v: "--c-line", use: "1px borders and row dividers." },
  { name: "Text", v: "--c-fg", use: "Body text." },
  { name: "Muted", v: "--c-muted", use: "Hints, meta, inactive steps." },
  { name: "Lime", v: "--c-lime", use: "The one main button per screen, done ticks, progress. Nothing else." },
  { name: "Gold", v: "--c-gold", use: "\"Check this\": guessed data, warnings." },
  { name: "Pink", v: "--c-pink", use: "The one theatrical moment (sticker, celebration). Never on text." },
  { name: "Sky", v: "--c-sky", use: "Links, focus ring, chart series 3." },
  { name: "Danger", v: "--c-danger", use: "Errors and delete only." },
  { name: "Paper", v: "--c-paper", use: "The resume document and the receipt only." },
];

/* ---------- 2. Logo ---------- */

function LogoA() {
  return <Wordmark size={28} />;
}
function LogoB() {
  return (
    <span className="inline-flex items-center gap-1 font-anton text-[36px] uppercase leading-none text-fg-strong">
      Offer<span className="text-lime">azi</span>
      <span className="ml-1 size-3 rounded-full bg-pink" aria-hidden />
    </span>
  );
}
function LogoC() {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="grid size-11 place-items-center rounded-[12px] bg-lime font-anton text-[26px] leading-none text-on-accent">O</span>
      <span className="font-sora text-[24px] font-bold tracking-tight text-fg-strong">Offerazi</span>
    </span>
  );
}

/* ---------- 3. Components ---------- */

const COMPONENTS = [
  { name: "Logo", spec: "Mark + wordmark. Sizes 20 / 28 / 40. Mark alone for favicon and tight spots.", replaces: "components/ui/Logo.tsx" },
  { name: "Sidebar", spec: "One frosted-glass panel, 248px, floats 12px from the edges, 20px radius. Same shape on every app page: logo, job card, Overview, steps 1–5 (number → tick when done), Settings, account. Slide-out sheet under 1024px.", replaces: "Sidebars inside StitchAppFrame.tsx and AppChrome.tsx" },
  { name: "PublicHeader", spec: "Solid, 64px. Logo left; Log in + Get started right. Landing, login, signup, terms.", replaces: "Per-page headers on public screens" },
  { name: "OnboardingHeader", spec: "Solid, 56px. Logo mark, \"Step 2 of 3\" with a thin progress bar, Exit link.", replaces: "Onboarding scene headers" },
  { name: "PageHeader", spec: "Eyebrow (\"Step 3 of 5 · Questions\") + H1 + one line. Step number comes from lib/steps.ts, the same as the sidebar.", replaces: "components/app/PageHeader.tsx (rebuilt)" },
  { name: "BottomBar", spec: "Sticky at the bottom of step pages: Back (secondary) left, the one main button right. 72px, solid.", replaces: "StitchStepFooter.tsx, PageFooter.tsx" },
  { name: "Button", spec: "Primary (lime) / Secondary (outline) / Ghost / Danger. 44px and 52px, pill. Press scale 0.97. One primary per screen.", replaces: "components/ui/Button.tsx" },
  { name: "Card", spec: "Solid card, 1px line, 20px radius, 24px padding. Variants: default, highlight (2px lime border, for Next up), paper.", replaces: "Ad-hoc card markup, TicketCard where it is not a moment" },
  { name: "Input", spec: "48px, 12px radius, label above in sentence case, hint and error 8px below, validate on blur.", replaces: "components/ui/Input.tsx" },
  { name: "Toast", spec: "Bottom-centre, solid card, 4s, success / error, polite live region. Rises 8px in 200ms.", replaces: "components/ui/Toast.tsx" },
];

/* ---------- 5. Build order ---------- */

const GROUPS: { title: string; items: string[]; done?: boolean }[] = [
  { title: "Group 0 · Done in this step", done: true, items: ["Company name never read as \"Careers\"; no \"CONFIRMED\" on guessed data (\"We read this from your link — check it\").", "\"Resume\" spelled without accents everywhere, rule added to CLAUDE.md and SPEC.md."] },
  { title: "Group 1 · Foundations", items: ["Type scale, spacing, colour roles and motion tokens in app/theme.css (Filmi and Pro both).", "Button, Card, Input, Toast rebuilt on the tokens."] },
  { title: "Group 2 · Shell", items: ["Logo, glass Sidebar, PageHeader, BottomBar.", "Swap every app page onto the one shell. One step count from lib/steps.ts.", "Remove fake telemetry, fake video chips, raw keys, \"+0\" stats."] },
  { title: "Group 3 · Overview + Settings", items: ["Overview: one Next up card + quiet checklist.", "Settings: iOS-style grouped lists (Profile, Look, Account, Danger zone)."] },
  { title: "Group 4 · Questions + Resume", items: ["Questions: list + reading pane, search and filter chips.", "Resume: split view (suggested changes left, paper document right)."] },
  { title: "Group 5 · Company + Scorecard", items: ["Company: article + side panel (key facts, people, talking points).", "Scorecard: rings summary, stat tiles, top 3 fixes, one Round 2 button."] },
  { title: "Group 6 · Mock interview", items: ["One FaceTime-style join screen (merge lobby + pre-call): Naisha illustration, mic check, round picker, Join.", "Room keeps voice only."] },
  { title: "Group 7 · Public + onboarding", items: ["PublicHeader and OnboardingHeader.", "Upload, Signup, Login, Onboarding 1–3 on the new Button / Input."] },
  { title: "Group 8 · Landing", items: ["Keep the hero, cut to 5 sections: hero, how it works, Naisha (same illustration as the app), scorecard proof, final call to action."] },
  { title: "Group 9 · Finish", items: ["Pro look pass, 390px pass, 1440×900 and 1280×800 screenshot checks.", "Full Playwright suite, build, lint, type check, then one commit."] },
];

/* ---------- page ---------- */

function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-12">
      <p className="text-caption font-semibold text-lime-fg">Part {n}</p>
      <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Spec({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[20px] border border-line bg-card p-6">
      <h3 className="text-[18px] font-semibold text-fg-strong">{title}</h3>
      <div className="mt-3 text-body text-fg">{children}</div>
    </div>
  );
}

function BeforeAfter({ name, before, after, changes }: { name: string; before: string; after: ReactNode; changes: string[] }) {
  return (
    <div className="grid gap-6">
      <h3 className="text-[22px] font-bold text-fg-strong">{name}</h3>
      <div>
        <p className="mb-2 text-caption font-semibold text-muted">Before · today at 1440×900</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- dev-only screenshot */}
        <img src={`/dev/audit/${before}`} alt={`${name} today`} width={1080} className="h-auto w-[1080px] max-w-full rounded-card border border-line" />
      </div>
      <div>
        <p className="mb-2 text-caption font-semibold text-muted">After · proposed, drawn at 1440×900</p>
        <div className="max-w-full overflow-x-auto">{after}</div>
      </div>
      <ul className="grid gap-1 text-body text-fg">
        {changes.map((c) => (
          <li key={c}>· {c}</li>
        ))}
      </ul>
    </div>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto max-w-[1144px] px-8 py-16 font-sora">
      <p className="text-caption font-semibold text-gold">Done · Groups 1–9 (foundations, shell, overview + settings, questions + resume, company + scorecard, mock interview, public + onboarding, landing, finish) · not linked</p>
      <h1 className="mt-2 font-anton text-[56px] uppercase leading-[60px] text-fg-strong">Offerazi · Step 2 redesign</h1>
      <p className="mt-4 max-w-[720px] text-body-l text-muted">
        Premium and calm, with the filmi voice in headlines and one theatrical moment per screen. Labels, buttons and numbers are
        plain. Everything important fits 1440×900 and 1280×800 with the main button visible.
      </p>

      <div className="mt-12 flex flex-col gap-16">
        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 1</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Live components</h2>
          <p className="mt-2 max-w-[720px] text-body text-muted">These are the real components the app now uses, not drawings. Try the buttons, tab through, and blur the email field.</p>
          <div className="mt-8"><LiveComponents /></div>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 2</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">The one shell</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Every app page now sits in one shell: the glass sidebar (jobs and the 5 steps), a top bar with the page title, and a 72px bottom bar with Back, the one main button and a status line.</li>
            <li>Every page opens with the same header: a plain step line (&ldquo;Step 3 of 5 · Questions&rdquo;, from lib/steps.ts), a Filmi H1 and one plain line.</li>
            <li>Removed: fake telemetry chips, the fake HD video chip, raw keys like VERSION, &ldquo;+0&rdquo; stats (now &ldquo;No change&rdquo;) and the old per-page footers and frames.</li>
            <li>Checked at 1440, 1280, 390 and 320, in Filmi and Pro dark and light. Long names wrap, and nothing scrolls sideways.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 3</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Overview + Settings</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Overview: one &ldquo;Next up&rdquo; card (the only lime-edged card) with the one main button, a Readiness card with one number and one bar, and a quiet checklist of the 5 steps with real numbers and a plain status (Done, In progress, Not started, Locked).</li>
            <li>Gone from Overview: the paper ticket, the verdict stamp, the director roast strip, the four coloured cards, the &ldquo;LIVE CALC&rdquo; chip and the fake seat numbers.</li>
            <li>The clapperboard is the one theatrical moment, beside the text on wide screens and hidden on smaller ones so it never covers anything.</li>
            <li>Settings: iOS-style grouped lists (Profile, Look, Account, Danger zone). Same fields, checks and messages as before.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 4</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Questions + Resume</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Questions: a list on the left with a search box and plain filter chips (All, Weak spots, Not practised, and one per source), and the question you&apos;re practising on the right. The selected row is the screen&apos;s one lime mark.</li>
            <li>The reading pane holds Why they ask, your answer with a live word count, one main button (Get feedback), Hint and Model answer, then Naisha&apos;s feedback with the score and what to fix. The locked model answer says why in plain text, not in a hover tip.</li>
            <li>Resume: four plain numbers (before → after), then a split view. Suggested changes on the left, each with your line, the suggestion, Reject and Accept. Your tailored resume on the right as a white page that stays in view on wide screens.</li>
            <li>Gone: the four ticket stubs, Ghost Check, the audit receipt and barcode, the floating dock, the Full Screenplay toggle, &ldquo;Inject metric&rdquo;, &ldquo;Accept Stub&rdquo; and the made-up &ldquo;clears the cutoff&rdquo; and &ldquo;0 hallucinated claims&rdquo; lines.</li>
            <li>The waiting panels for both screens are now plain cards with a progress bar and one button.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 5</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Company + Scorecard</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Company: the brief reads like an article. Plain section cards (What they do, Customers, money and scale, Recent news, Competitors, Culture), every fact with a small link to the page it came from, then Questions to ask them and the quiz.</li>
            <li>The side panel holds Key facts, People and Talking points. Talking points is the screen&apos;s one lime-edged card, with a Copy talking points button.</li>
            <li>Scorecard: three rings for Content, Delivery and Structure beside the overall score. The overall is still the average of all 7 scores, so it matches Overview and the receipt.</li>
            <li>Three plain tiles with goals: speaking pace (goal 130–150 wpm), filler words (goal under 5) and average answer length. Then the top 3 fixes, each with Drill this, and one main button: Start Round 2: HR.</li>
            <li>Below: all 7 scores with bars, what you said vs your CV, key moments with stronger takes, and the receipt to download or share.</li>
            <li>Gone: the tilted dossier cards, stickers, scissors line, fake barcode on the brief, &ldquo;ZERO GUESSWORK&rdquo; and the coloured ticket cards.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 6</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Mock interview</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>One join screen instead of two steps: Naisha&apos;s tile on the left, a Ready to join? card on the right with the round picker, a real mic check and one Join button.</li>
            <li>The mic check shows a level bar from your real microphone. It never asks for the camera, and the connection line shows only whether you are online.</li>
            <li>Join opens the room and Naisha starts straight away. Opening the room link cold sends you back to the join screen, because the browser only lets her speak after a click.</li>
            <li>The room keeps voice only: plain round title, timer, captions, your mic state, Plan and End round. If the round can&apos;t start you see Try again and a way back.</li>
            <li>Gone: the second lobby modal, Tech Check, fake wave bars, pulsing dots, &ldquo;Voice only&rdquo; chips and the blur in the room.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 7</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Public + onboarding</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Public header: solid, 64px, the logo on the left and Log in and Get started on the right. Upload, Sign up, Log in, Forgot and Reset password all sit under it.</li>
            <li>Upload: three plain cards (your CV, the company website, the job description with Paste and a character count) and one Continue button.</li>
            <li>Sign up, Log in, Forgot and Reset password: one plain card each, plain labels above 48px fields, errors shown when you leave a field, and one main button.</li>
            <li>Onboarding header: solid, 56px, the logo mark, &ldquo;Step N of 3&rdquo; with a thin progress bar, and Exit back to your preps.</li>
            <li>Step 1 checks the company and role (&ldquo;We read this from your job post. Check it.&rdquo;). Step 2 picks the day from the next 7 days, quick picks or any date, or Not scheduled yet. Step 3 shows the four build steps with plain states, Try again or Skip this step, then Go to my prep.</li>
            <li>Gone: ticket stubs, &ldquo;ITEM 01&rdquo; labels, Claim ticket, Start the shoot, the scene-by-scene clapper copy and the forced pause after step 1.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 8</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Landing</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Five sections: the hero, How it works, Meet Naisha, a sample scorecard and a final call to action. It uses the same public header and footer as the other public pages.</li>
            <li>Hero: &ldquo;Lights. Camera. Hired.&rdquo; in the Display style (the only time it is used), one plain sentence, and one main button, Upload your CV. A paper card lists what your prep includes.</li>
            <li>Naisha uses the same drawing as the join screen in the app. The sample scorecard uses the same rings and numbers style as the real one, and its overall score (7.4) is the average of the three scores shown.</li>
            <li>Get started in the header is a secondary button on every public page, so each page keeps its own one main button.</li>
            <li>Gone: the question ticker, the one-liner banner, the six feature posters, the newspaper page, the tier list, pricing, the FAQ, the fake call controls, REC and timecodes, barcodes and the credits footer.</li>
          </ul>
        </section>

        <section className="border-t border-line pt-12">
          <p className="text-caption font-semibold text-lime-fg">Built · Group 9</p>
          <h2 className="mt-1 font-sora text-[28px] font-bold leading-9 text-fg-strong">Finish</h2>
          <ul className="mt-4 flex max-w-[720px] list-disc flex-col gap-2 pl-5 text-body text-muted">
            <li>Every screen checked at 320, 390, 1280×800, 1440×900 and 1440 with text at 200%, in Filmi, Pro dark and Pro light, with worst-case names and answers.</li>
            <li>The screen audit now also checks that each screen shows one main button, visible without scrolling at 1280×800 and 1440×900.</li>
            <li>Fixed: two main buttons on Forgot password (Get started is now secondary on every public page) and the lime chosen day on onboarding step 2 (now a quiet outlined tile).</li>
            <li>Fixed: the scorecard score list no longer pushes numbers out at large text, the room&apos;s &ldquo;In Progress&rdquo; badge no longer wraps (now &ldquo;Now&rdquo;), Title Case room labels, and &ldquo;Copy Ammo&rdquo; is now &ldquo;Copy talking points&rdquo;.</li>
          </ul>
        </section>

        <Section n={1} title="Design system">
          <h3 className="text-[18px] font-semibold text-fg-strong">Type scale · 8 styles</h3>
          <div className="mt-4 flex flex-col divide-y divide-line rounded-[20px] border border-line bg-card">
            {TYPE.map((t) => (
              <div key={t.name} className="grid items-center gap-6 px-6 py-4 md:grid-cols-[220px_1fr]">
                <div>
                  <p className="text-body font-semibold text-fg-strong">{t.name}</p>
                  <p className="text-caption text-muted">{t.spec}</p>
                  <p className="text-caption text-muted">{t.use}</p>
                </div>
                <p className={`${t.font} truncate text-fg-strong`} style={{ fontSize: Math.min(t.px, 64), lineHeight: `${Math.min(t.lh, 68)}px` }}>
                  {t.name === "Number" ? "7.4" : t.name === "Display" || t.name === "H1" ? "Lights. Camera. Hired." : "Tailor your resume for this job"}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Spec title="Spacing · 4px base">
              <div className="grid gap-2">
                {SPACE.map(([s, use]) => (
                  <div key={s} className="grid grid-cols-[40px_72px_1fr] items-center gap-3">
                    <span className="tabular-nums text-fg-strong">{s}</span>
                    <span className="h-3 rounded-sm bg-lime" style={{ width: s }} />
                    <span className="text-caption text-muted">{use}</span>
                  </div>
                ))}
              </div>
            </Spec>
            <Spec title="Grid">
              <ul className="grid gap-2">
                <li><b className="text-fg-strong">App:</b> glass sidebar 248px floating 12px in, content starts at 272px, 32px page padding, 12 columns, 24px gutter.</li>
                <li><b className="text-fg-strong">Top bar:</b> 56px, solid card colour, breadcrumb title that matches the sidebar item.</li>
                <li><b className="text-fg-strong">Content width:</b> fluid up to 1136px; reading text max 720px.</li>
                <li><b className="text-fg-strong">Height budget (800px):</b> top bar 56 + header 104 + main card, so the main button sits above ~520px.</li>
                <li><b className="text-fg-strong">Public:</b> 1200px max, 64px header, 64px section rhythm.</li>
                <li><b className="text-fg-strong">390px:</b> one column, 16px padding, sidebar becomes a sheet.</li>
              </ul>
            </Spec>
          </div>

          <h3 className="mt-10 text-[18px] font-semibold text-fg-strong">Colours · and when each is used</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {COLOURS.map((c) => (
              <div key={c.name} className="flex items-center gap-4 rounded-[16px] border border-line bg-card p-3">
                <span className="size-12 shrink-0 rounded-[10px] border border-line" style={{ background: `var(${c.v})` }} />
                <div>
                  <p className="text-body font-semibold text-fg-strong">{c.name}</p>
                  <p className="text-caption text-muted">{c.use}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-caption text-muted">The Pro look keeps every role and swaps the values (dark and light), so screens never need to know which look is on.</p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Spec title="Card">
              <p>Solid card colour, 1px line border, 20px radius, 24px padding, no shadow. Highlight variant: 2px lime border, used once (Next up). Cards in a row share a height.</p>
            </Spec>
            <Spec title="Button">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex h-11 items-center rounded-full bg-lime px-5 text-body font-semibold text-on-accent">Primary</span>
                <span className="inline-flex h-11 items-center rounded-full border border-line bg-card-2 px-5 text-body font-semibold text-fg-strong">Secondary</span>
                <span className="inline-flex h-11 items-center px-2 text-body font-semibold text-sky">Ghost</span>
              </div>
              <p className="mt-3">Pill. 44px (default) or 52px (the hero action). Sentence case, verb first: &quot;Start step 1: Resume&quot;. One primary per screen.</p>
            </Spec>
            <Spec title="Input">
              <label htmlFor="sg-company" className="text-body font-semibold text-fg-strong">Company name</label>
              <input id="sg-company" defaultValue="Paisalabs" className="mt-2 h-12 w-full rounded-[12px] border border-gold bg-surface px-4 text-body-l text-fg-strong" />
              <p className="mt-2 text-caption text-gold">We read this from your link — check it</p>
            </Spec>
          </div>

          <div className="mt-6">
            <Spec title="Motion · one press, one easing, three durations">
              <ul className="grid gap-1">
                <li><b className="text-fg-strong">Press:</b> scale(0.97) on :active for buttons and clickable cards.</li>
                <li><b className="text-fg-strong">Easing:</b> cubic-bezier(0.23, 1, 0.32, 1), a strong ease-out, for everything.</li>
                <li><b className="text-fg-strong">Durations:</b> 120ms press, hover and colour · 200ms toggles, popovers, toasts · 320ms sheets, the sidebar sheet, page reveals.</li>
                <li><b className="text-fg-strong">Reduced motion:</b> no movement; opacity and colour changes only.</li>
              </ul>
              <div className="mt-4 flex gap-3">
                <button type="button" className="h-11 rounded-full bg-lime px-5 text-body font-semibold text-on-accent transition-transform duration-[120ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100">
                  Press me
                </button>
              </div>
            </Spec>
          </div>
        </Section>

        <Section n={2} title="Logo options">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { k: "A · Aperture (recommended)", el: <LogoA />, note: "An \"O\" lens with a lime dot. Unbounded wordmark. Calm, works at 16px as a favicon, fits both looks." },
              { k: "B · Poster", el: <LogoB />, note: "Anton wordmark with a lime \"azi\" and a pink spotlight dot. Loudest; closest to today." },
              { k: "C · Tile", el: <LogoC />, note: "Lime app-icon tile with an Anton \"O\" + Sora wordmark. Very app-like, less filmi." },
            ].map((o) => (
              <div key={o.k} className="flex flex-col gap-4 rounded-[20px] border border-line bg-card p-6">
                <p className="text-caption font-semibold text-muted">{o.k}</p>
                <div className="grid h-24 place-items-center rounded-[12px] bg-bg">{o.el}</div>
                <p className="text-body text-fg">{o.note}</p>
              </div>
            ))}
          </div>
          <Spec title="Where the logo appears">
            <ul className="grid gap-1">
              <li>Sidebar top (mark + wordmark, 20px) · PublicHeader (28px) · OnboardingHeader (mark only) · emails header · favicon and app icon (mark only).</li>
              <li>Landing hero does not repeat it. Never on the exported resume PDF/DOCX: that goes to recruiters and must look like the candidate&apos;s own.</li>
            </ul>
          </Spec>
        </Section>

        <Section n={3} title="Shared components">
          <div className="overflow-hidden rounded-[20px] border border-line bg-card">
            {COMPONENTS.map((c, i) => (
              <div key={c.name} className={`grid gap-2 px-6 py-4 md:grid-cols-[180px_1fr_260px] md:gap-6 ${i ? "border-t border-line" : ""}`}>
                <p className="text-body font-semibold text-fg-strong">{c.name}</p>
                <p className="text-body text-fg">{c.spec}</p>
                <p className="text-caption text-muted">Replaces: {c.replaces}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-body text-muted">
            Glass rule: only the sidebar (and its mobile sheet) is frosted. The top bar, cards, dialogs and the bottom bar stay solid, so
            there is never glass on glass.
          </p>
        </Section>

        <Section n={4} title="Before / after">
          <div className="flex flex-col gap-16">
            <BeforeAfter
              name="Overview"
              before="08-overview-1440.png"
              after={<Frame width={1080} label="Overview after: Next up card and checklist"><OverviewAfter /></Frame>}
              changes={[
                "One \"Next up\" card with the one main button; everything else is a quiet checklist.",
                "Readiness is one number; no \"+0\" stats, no fake telemetry.",
                "The clapperboard is the screen's one theatrical moment, beside the text, never over it.",
              ]}
            />
            <BeforeAfter
              name="Questions"
              before="11-questions-1440.png"
              after={<Frame width={1080} label="Questions after: list and reading pane"><QuestionsAfter /></Frame>}
              changes={[
                "Mail-style: list with search and filters on the left, the chosen question on the right.",
                "Plain labels (\"Why they ask\", \"Your answer\"); raw keys removed.",
                "\"Step 3 of 5\" matches the sidebar number.",
              ]}
            />
            <BeforeAfter
              name="Scorecard"
              before="15-scorecard-1440.png"
              after={<Frame width={1080} label="Scorecard after: rings summary"><ScorecardAfter /></Frame>}
              changes={[
                "Fitness-style rings for Content, Delivery, Structure; overall 7.4 is their average and is the same number on Overview.",
                "Three plain stat tiles with goals, then top 3 fixes with Drill this.",
                "One main button: Start Round 2: HR.",
              ]}
            />
          </div>
        </Section>

        <Section n={5} title="Build order · small groups">
          <div className="grid gap-4 md:grid-cols-2">
            {GROUPS.map((g) => (
              <div key={g.title} className={`rounded-[20px] border bg-card p-6 ${g.done ? "border-lime" : "border-line"}`}>
                <p className="text-body font-semibold text-fg-strong">{g.title}</p>
                <ul className="mt-2 grid gap-1 text-body text-fg">
                  {g.items.map((it) => (
                    <li key={it}>· {it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-body text-muted">
            After each group: build, lint, type check, the Playwright tests for those screens, and screenshots at 1440×900 and 1280×800.
            I stop after each group so you can look.
          </p>
        </Section>
      </div>
    </main>
  );
}
