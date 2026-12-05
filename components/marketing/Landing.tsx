import NaishaFeed from "@/components/app/NaishaFeed";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

/**
 * Landing page, five sections: hero, how it works, Naisha, a sample scorecard, and a final call to action.
 * Filmi voice lives in the H1 only; everything else is plain. Sample content uses a fictional company.
 */

const H2 = "font-display text-h1 uppercase text-balance text-fg-strong";
const SECTION = "mx-auto w-full max-w-content px-page py-16 lg:py-24";

const STEPS = [
  {
    icon: "upload_file",
    title: "Add your CV and the job",
    body: "Upload your CV and paste the job post. Takes about a minute.",
  },
  {
    icon: "checklist",
    title: "Get your prep",
    body: "A resume tailored to this job, a short brief on the company and the questions they're likely to ask.",
  },
  {
    icon: "mic",
    title: "Practise with Naisha",
    body: "Answer out loud in a mock interview, then read your scorecard and fix the weak spots.",
  },
] as const;

const PREP = ["Resume tailored to the job", "Company brief", "24 likely questions", "Two mock rounds with Naisha"] as const;

// Sample scorecard. The overall score is the average of the three shown: (7.8 + 6.9 + 7.5) / 3 = 7.4.
const RINGS = [
  { label: "Content", value: 7.8, color: "var(--c-ring-1)" },
  { label: "Delivery", value: 6.9, color: "var(--c-ring-2)" },
  { label: "Structure", value: 7.5, color: "var(--c-ring-3)" },
] as const;

const FIXES = [
  { title: "Lead with the result", why: "Say the outcome in your first sentence, then explain how you got there." },
  { title: "Put a number on it", why: "“Improved checkout” lands better as “cut checkout drop-off by 12%.”" },
  { title: "Fewer filler words", why: "You said “basically” 6 times. Pause instead." },
] as const;

function Ring({ r, value, color }: { r: number; value: number; color: string }) {
  const c = 2 * Math.PI * r;
  return (
    <>
      <circle cx="110" cy="110" r={r} fill="none" stroke="var(--c-card-3)" strokeWidth="18" />
      <circle
        cx="110"
        cy="110"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="18"
        strokeLinecap="round"
        strokeDasharray={`${(value / 10) * c} ${c}`}
        transform="rotate(-90 110 110)"
      />
    </>
  );
}

export function Landing() {
  return (
    <PublicPage current="landing">
      {/* 1. Hero */}
      <section aria-labelledby="hero-h" className="mx-auto grid w-full max-w-content items-center gap-10 px-page py-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12 lg:py-16">
        <div className="flex min-w-0 flex-col items-start">
          <h1 id="hero-h" className="font-display-hero text-display-hero uppercase text-fg-strong">
            <span className="block">Lights.</span>
            <span className="block text-lime-fg">Camera.</span>
            <span className="block">Hired.</span>
          </h1>
          <p className="mt-6 max-w-xl text-body-l text-fg">
            Interview prep for one job at a time. Paste the job post, upload your CV, and walk in knowing what to say.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <ButtonLink href="/start" size="lg" iconRight="arrow_forward">
              Upload your CV
            </ButtonLink>
            <ButtonLink href="#how-it-works" variant="ghost" size="lg">
              See how it works
            </ButtonLink>
          </div>
          <p className="mt-4 text-caption text-muted">Free to start. No card needed.</p>
        </div>

        <Card tone="paper" pad="lg" aria-label="Sample prep" className="w-full max-w-[440px] justify-self-center lg:justify-self-end">
          <p className="text-caption font-semibold uppercase tracking-caps opacity-70">Your prep</p>
          <p className="mt-1 text-h3 font-semibold">Product Analyst at Paisa Labs</p>
          <ul className="mt-5 grid gap-3 border-t border-current/15 pt-5">
            {PREP.map((item) => (
              <li key={item} className="flex items-center gap-3 text-body">
                <Icon name="check_circle" className="icon-md shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* 2. How it works */}
      <section id="how-it-works" aria-labelledby="how-h" className={SECTION}>
        <h2 id="how-h" className={H2}>
          How it works
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Card as="li" key={s.title} className="flex flex-col gap-3">
              <span className="flex items-center gap-3 text-muted">
                <span className="font-unbounded text-body font-bold tabular-nums">{i + 1}</span>
                <Icon name={s.icon} className="icon-md" />
              </span>
              <h3 className="text-h3 font-semibold text-fg-strong">{s.title}</h3>
              <p className="text-body text-fg">{s.body}</p>
            </Card>
          ))}
        </ol>
      </section>

      {/* 3. Naisha */}
      <section id="meet-naisha" aria-labelledby="naisha-h" className={SECTION}>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          <div className="relative aspect-video w-full overflow-hidden rounded-panel border border-line bg-ink">
            <NaishaFeed speaking={false} />
            <div className="absolute bottom-3 left-3 rounded-full bg-ink/85 px-3 py-1.5 text-sm font-medium text-white-fg">
              Naisha · AI interviewer
            </div>
          </div>
          <div className="min-w-0">
            <h2 id="naisha-h" className={H2}>
              Meet Naisha
            </h2>
            <p className="mt-4 text-body-l text-fg">
              Your mock interviewer. She asks the questions this job is likely to bring up, listens to your answers and asks a follow-up when you&apos;re vague.
            </p>
            <ul className="mt-6 grid gap-3">
              {["Two rounds: one on the role, one on you", "Speak your answers, or type them", "Voice only. She never asks for your camera"].map((t) => (
                <li key={t} className="flex items-start gap-3 text-body text-fg">
                  <Icon name="check" className="icon-md mt-0.5 shrink-0 text-good-fg" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Scorecard proof */}
      <section id="scorecard" aria-labelledby="score-h" className={SECTION}>
        <h2 id="score-h" className={H2}>
          A scorecard after every round
        </h2>
        <p className="mt-4 max-w-2xl text-body-l text-fg">Clear scores, and the three things to fix before the real thing. This is a sample.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <Card aria-label="Sample scores" pad="lg" className="flex flex-wrap items-center justify-center gap-8">
            <svg viewBox="0 0 220 220" aria-hidden className="size-[160px] shrink-0 sm:size-[180px]">
              {RINGS.map((ring, i) => (
                <Ring key={ring.label} r={96 - i * 24} value={ring.value} color={ring.color} />
              ))}
            </svg>
            <div className="min-w-[min(13rem,100%)] flex-1">
              <p className="text-caption font-semibold text-muted">Overall</p>
              <p className="font-unbounded text-[56px] font-bold leading-[60px] text-fg-strong tabular-nums">
                7.4<span className="text-body-l font-semibold text-muted">/10</span>
              </p>
              <ul className="mt-4 grid max-w-56 gap-2">
                {RINGS.map((ring) => (
                  <li key={ring.label} className="flex items-center gap-3 text-body text-fg">
                    <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: ring.color }} />
                    <span className="min-w-0 flex-1">{ring.label}</span>
                    <span className="shrink-0 font-semibold text-fg-strong tabular-nums">{ring.value.toFixed(1)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
          <Card aria-label="Sample top fixes" pad="lg">
            <h3 className="text-h3 font-semibold text-fg-strong">Top 3 fixes</h3>
            <ol className="mt-4 grid">
              {FIXES.map((f, i) => (
                <li key={f.title} className="flex items-start gap-4 border-t border-line py-4 last:pb-0">
                  <span aria-hidden className="w-4 shrink-0 font-unbounded text-body font-bold text-muted">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-body-l font-semibold text-fg-strong">{f.title}</span>
                    <span className="mt-0.5 block text-body text-fg">{f.why}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </section>

      {/* 5. Final call to action */}
      <section aria-labelledby="cta-h" className={SECTION}>
        <Card pad="lg" className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h2 id="cta-h" className={H2}>
              Got an interview coming up?
            </h2>
            <p className="mt-3 text-body-l text-fg">Start with your CV and the job post. Your prep is ready in a few minutes.</p>
          </div>
          <ButtonLink href="/start" size="lg" iconRight="arrow_forward" className="w-full shrink-0 md:w-auto">
            Upload your CV
          </ButtonLink>
        </Card>
      </section>
    </PublicPage>
  );
}
