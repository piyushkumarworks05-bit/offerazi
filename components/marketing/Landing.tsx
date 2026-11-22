import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { Sticker } from "@/components/ui/Sticker";
import { cn } from "@/lib/cn";
import { SiteFooter } from "./SiteFooter";

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#what-you-get", label: "What you get" },
  { href: "#meet-naisha", label: "Meet Naisha" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

const TICKER = [
  "TELL ME ABOUT YOURSELF",
  "WHY SHOULD WE HIRE YOU?",
  "WHERE DO YOU SEE YOURSELF IN 5 YEARS?",
  "WE'LL GET BACK TO YOU",
  "UNDER PROCESS",
  "GHOSTED",
  "WHAT ARE YOUR SALARY EXPECTATIONS?",
];

const TAKES = [
  {
    take: "TAKE 01",
    tag: "ADMIT ONE",
    title: "DROP THE EVIDENCE",
    body: "Your current CV, the job description and the company website. Nothing else. No 40-question personality quizzes.",
    foot: "INPUT: CV + JD + URL (under 60 sec)",
    tone: "bg-paper text-on-paper",
  },
  {
    take: "TAKE 02",
    tag: "VIP PASS",
    title: "WE GO FULL PAPARAZZI",
    body: "Your résumé tailored to this exact JD, a cited brief on the company, and the questions this role is likely to throw at you.",
    foot: "OUTPUT: YOUR PREP KIT",
    tone: "bg-lime text-on-accent",
  },
  {
    take: "TAKE 03",
    tag: "FINAL CUT",
    title: "FACE NAISHA",
    body: "Two voice mock rounds with our relentless AI interviewer. Role round + HR round, followed by a box-office receipt and verdict.",
    foot: "FORMAT: 15–20 MIN VOICE ROUNDS",
    tone: "bg-pink text-on-accent",
  },
];

const ARSENAL = [
  {
    kicker: "01 • RÉSUMÉ REWRITE",
    title: "MAKEOVER, NOT A FAKE-OVER",
    body: "Your real experience rewritten with sharp, measurable bullets for this exact role. If a number is missing, we ask you for it.",
    foot: "Zero fake facts.",
    tone: "bg-pink",
  },
  {
    kicker: "02 • COMPANY BRIEF",
    title: "THE COMPANY EXCLUSIVE",
    body: "What they do, who leads them, funding when it's public, rivals and recent news. Every fact with its source and date.",
    foot: "Gossip, but cited.",
    tone: "bg-gold",
  },
  {
    kicker: "03 • QUESTION BANK",
    title: "THE LIKELY SCRIPT",
    body: "40 questions built from the JD, your CV and the company: role, résumé, behavioural and company-specific, each with why they ask it.",
    foot: "Honest labels only.",
    tone: "bg-violet",
  },
  {
    kicker: "04 • DRILL STUDIO",
    title: "REHEARSAL ROOM",
    body: "Type or speak your answer. Get scored on content, structure and specifics, with a STAR check and a stronger version using only your facts.",
    foot: "Unlimited retakes.",
    tone: "bg-lime",
  },
  {
    kicker: "05 • MOCK INTERVIEW",
    title: "FACE NAISHA",
    body: "A timed voice interview that follows a real plan: intro, résumé deep-dive, projects, role questions, wrap-up. Follow-ups when you're vague.",
    foot: "She notices everything.",
    tone: "bg-sky",
  },
  {
    kicker: "06 • THE VERDICT",
    title: "BOX OFFICE REPORT",
    body: "Pace, filler words and pauses counted from your transcript, 7 scored dimensions with quotes, and the exact 3 fixes to drill next.",
    foot: '"Basically" × 14. We counted.',
    tone: "bg-orange",
  },
];

const TIERS = [
  {
    t: "S",
    name: "Offerazi",
    badge: "God tier",
    body: "Tailored résumé, cited company brief, an honest question bank, voice mock rounds with Naisha, and an instant verdict.",
    tone: "bg-lime",
  },
  {
    t: "A",
    name: "A friend who actually has time",
    body: "Great morale boost, supportive vibes, but doesn't know product metrics and cancels 10 minutes before the call.",
    tone: "bg-gold",
  },
  {
    t: "C",
    name: "YouTube at 2 a.m.",
    body: '"Top 10 killer answers that will shock the interviewer". You wake up with 4 tabs open and remember exactly none of them.',
    tone: "bg-sky",
  },
  {
    t: "F",
    name: '"I\'ll just wing it"',
    badge: "Disaster",
    body: '"Sir, could you repeat the question? Also, what does your company actually do?"',
    tone: "bg-pink",
  },
];

const PRICING = [
  {
    pass: "PASS 01",
    name: "FREE",
    price: "₹0",
    sub: "Try it on one job",
    yes: ["Résumé match check", "10 likely questions", "1 short practice drill"],
    no: ["Company brief", "Full mock rounds with Naisha"],
    cta: "Start free",
  },
  {
    pass: "PASS 02",
    name: "JOB PACK",
    price: "₹999",
    sub: "One job • 30 days",
    yes: ["Résumé tailored to 1 role", "Cited company brief", "Full 40-question bank + practice", "2 mock rounds with Naisha", "Scorecard and verdict"],
    no: [],
    cta: "Get Job Pack",
    featured: true,
  },
  {
    pass: "PASS 03",
    name: "JOB HUNT",
    price: "₹2,499",
    sub: "Three jobs • 90 days",
    yes: ["Everything in Job Pack, for 3 roles", "6 mock rounds with Naisha", "Résumé versions per role"],
    no: [],
    cta: "Get Job Hunt",
  },
  {
    pass: "PASS 04",
    name: "PLACEMENT SEASON",
    price: "₹3,999",
    sub: "Six jobs • 180 days",
    yes: ["Everything in Job Pack, for 6 roles", "12 mock rounds with Naisha", "Built for campus placement season"],
    no: [],
    cta: "Get Placement Season",
  },
];

const FAQ = [
  {
    q: "Is this a cheating tool?",
    a: "No. Nothing runs during your actual interview. No hidden teleprompters, no earpiece whispers. We prep you so thoroughly beforehand that you simply don't need crutches.",
  },
  {
    q: "Will you add fake stuff to my résumé?",
    a: "Never. We only rephrase what's already true in your CV. If a bullet needs a number, we ask you for it instead of making one up, and missing skills are only added when you confirm you have them.",
  },
  {
    q: "Where do the questions come from?",
    a: "They're generated from the job description, your CV and the company's own website, and labelled honestly: role-specific, from your CV, behavioural or company-specific. We don't claim any question was 'asked here before'.",
  },
  {
    q: "Which roles and industries do you support?",
    a: "Product, engineering, data, growth, consulting, sales and operations roles all work well. If the interview involves thinking on your feet, Offerazi can prep you for it.",
  },
  {
    q: "What happens to my uploaded CV and private data?",
    a: "Your CV is stored in a private bucket only your account can read, and it's only used for your prep. It's never sold or published. You can delete your account and all your data from Settings at any time.",
  },
];

export function Landing() {
  return (
    <div className="min-h-dvh bg-bg">
      {/* Top nav */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <ul className="hidden items-center gap-6 lg:flex">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-sm font-semibold text-fg hover:text-lime">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-md px-3 py-2 text-sm font-semibold text-fg hover:text-lime">
              Log in
            </Link>
            <span className="hidden sm:contents">
              <ButtonLink href="/start" size="sm">
                Upload your CV
              </ButtonLink>
            </span>
          </div>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="sunburst pointer-events-none absolute inset-0 opacity-70" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
            <div className="flex min-w-0 flex-col items-start gap-6">
              <Chip tone="pink">★ Now showing: your next job ★</Chip>
              <h1 className="font-display text-7xl leading-[0.9] text-fg-strong uppercase sm:text-8xl lg:text-9xl">
                Lights.
                <br />
                <span className="text-lime">Camera.</span>
                <br />
                <span className="text-pink">Hired.</span>
              </h1>
              <p className="max-w-lg text-lg text-fg">
                Your interview is a premiere. We&apos;re the rehearsal, the gossip column and the critic. Paste one job and walk in
                with the script.
              </p>
              <div className="flex w-full flex-wrap gap-3">
                <ButtonLink href="/start" size="lg" icon="upload_file" className="h-auto min-h-14 w-full py-3 text-center whitespace-normal! sm:w-auto">
                  Upload your CV — it&apos;s free
                </ButtonLink>
                <ButtonLink href="#how-it-works" size="lg" variant="dark" className="w-full sm:w-auto">
                  See how it works
                </ButtonLink>
              </div>
              <p className="flex items-center gap-2 text-sm text-muted">
                <Icon name="verified" className="text-lime" /> No card. No cheating. Just suspiciously well-prepared you.
              </p>
            </div>

            {/* Collage */}
            <div className="relative mx-auto w-full max-w-md lg:mt-8" aria-hidden>
              <div className="absolute -top-6 -left-4 rotate-[-8deg] rounded-ticket border-2 border-black bg-violet px-5 py-3 font-mono text-xs font-bold text-on-accent">
                ROW A • SEAT 01 · BOX OFFICE PASS
              </div>
              <div className="relative rotate-2 rounded-ticket bg-paper p-6 text-on-paper shadow-[var(--shadow-ticket)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] font-bold tracking-widest text-on-paper-muted">TARGET ROLE</p>
                    <p className="font-display text-2xl uppercase">Paisa Labs • Product Analyst</p>
                  </div>
                  <div className="rounded-field border-2 border-black bg-lime px-3 py-2 text-center">
                    <p className="font-mono text-[9px] font-bold">READINESS</p>
                    <p className="font-display text-2xl leading-none">75%</p>
                  </div>
                </div>
                <div className="mt-5 rounded-field border-2 border-dashed border-paper-line p-4 font-mono text-xs">
                  <p className="mb-2 font-bold tracking-widest">ROAST RECEIPT: MOCK ROUND 1</p>
                  {[
                    ["Archetype", "The Delivery Guy"],
                    ["STAR structure", "Solid"],
                    ['Filler ("basically")', "× 14"],
                    ["Company facts cited", "Accurate"],
                  ].map(([k, v]) => (
                    <p key={k} className="flex justify-between border-b border-paper-line py-1 last:border-0">
                      <span className="text-on-paper-muted">{k}</span>
                      <span className="font-bold">{v}</span>
                    </p>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="barcode h-8 w-32" />
                  <span className="rotate-[-8deg] rounded border-2 border-[#1f7a1f] px-2 font-display text-lg text-[#1f7a1f]">SAMPLE</span>
                </div>
              </div>
              <Sticker tone="gold" rotate={-6} className="absolute -bottom-4 -left-2">
                ★ Premiere in 4 days
              </Sticker>
              <Sticker tone="lime" rotate={5} className="absolute -right-2 top-1/3">
                0 fake facts
              </Sticker>
              <Sticker tone="pink" rotate={-3} className="absolute -bottom-6 right-6">
                She notices 👀
              </Sticker>
            </div>
          </div>
        </section>

        {/* Ticker */}
        <section aria-label="Lines you've dreaded" className="border-y-2 border-black bg-pink py-3 text-on-accent">
          <div className="overflow-hidden">
            <div className="animate-marquee flex w-max gap-8 font-display text-2xl whitespace-nowrap">
              {[...TICKER, ...TICKER].map((line, i) => (
                <span key={i} className="flex items-center gap-8">
                  {line} <span aria-hidden>✦</span>
                </span>
              ))}
            </div>
          </div>
        </section>
        <p className="py-4 text-center text-sm text-muted">
          Every line you&apos;ve ever dreaded. <span className="font-bold text-lime">Rehearsed until it&apos;s boring.</span>
        </p>

        {/* One-liner */}
        <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6">
          <h2 className="font-display text-5xl leading-none text-fg-strong uppercase sm:text-7xl">
            You don&apos;t need luck.
            <br />
            <span className="text-lime">You need a rehearsal.</span>
          </h2>
          <p className="mt-6 text-lg">
            Offerazi preps you for <span className="font-bold text-lime underline decoration-2 underline-offset-4">one specific job</span>,
            end to end.
          </p>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Chip tone="gold">🎬 The production blueprint</Chip>
              <h2 className="mt-3 font-display text-5xl text-fg-strong uppercase">The shoot schedule</h2>
            </div>
            <p className="max-w-sm text-muted">Three crisp takes before release day. From blind spots to standing ovation.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TAKES.map((t) => (
              <article key={t.take} className={cn("ticket-notch-x flex flex-col rounded-ticket p-6", t.tone)}>
                <div className="flex items-center justify-between font-mono text-xs font-bold">
                  <span className="rounded border-2 border-current px-2 py-0.5">{t.take}</span>
                  <span>{t.tag}</span>
                </div>
                <h3 className="mt-5 font-display text-3xl uppercase">{t.title}</h3>
                <p className="mt-3 flex-1 text-sm">{t.body}</p>
                <p className="mt-5 border-t-2 border-dashed border-current/30 pt-3 font-mono text-[11px] font-bold">{t.foot}</p>
                <div className="barcode mt-3 h-6 w-28" aria-hidden />
              </article>
            ))}
          </div>
        </section>

        {/* Arsenal */}
        <section id="what-you-get" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <Chip tone="lime">★ Feature showcase ★</Chip>
          <h2 className="mt-3 font-display text-5xl text-fg-strong uppercase">Now showing: the arsenal</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Six tools built so you walk in knowing more about their business than the junior interviewer across the screen.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ARSENAL.map((a, i) => (
              <article key={a.title} className={cn("relative overflow-hidden rounded-card border-2 border-black p-6 text-on-accent shadow-[var(--shadow-pop-lg)]", a.tone)}>
                <p className="font-mono text-[11px] font-bold">{a.kicker}</p>
                <h3 className="mt-3 font-display text-3xl leading-none uppercase">{a.title}</h3>
                <p className="mt-3 text-sm">{a.body}</p>
                <p className="mt-4 font-bold">{a.foot}</p>
                <span className="pointer-events-none absolute -right-2 -bottom-4 font-display text-7xl opacity-15" aria-hidden>
                  #{String(i + 1).padStart(2, "0")}
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* Tabloid */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-label="The Daily Offerazi">
          <div className="rotate-[-0.5deg] bg-paper p-6 text-on-paper shadow-[var(--shadow-ticket)] sm:p-10">
            <div className="flex flex-wrap justify-between gap-2 border-b-2 border-on-paper pb-2 font-mono text-[10px] font-bold">
              <span>VOL. 1 • NO. 42</span>
              <span>LATE CITY EXTRA EDITION</span>
              <span>WEATHER: HIGH CHANCE OF OFFERS</span>
            </div>
            <p className="mt-4 text-center font-display text-5xl uppercase sm:text-7xl">The Daily Offerazi</p>
            <p className="border-b-4 border-double border-on-paper pb-3 text-center font-mono text-[10px]">
              &ldquo;ALL THE GOSSIP, NONE OF THE SWEATING.&rdquo; • PUBLISHED DAILY FROM THE INTERVIEW TRENCHES
            </p>
            <div className="mt-6">
              <Chip tone="pink">Front page exclusive</Chip>
              <h3 className="mt-3 font-display text-4xl leading-none uppercase sm:text-5xl">Local candidate stuns panel with actual numbers</h3>
              <p className="mt-3 max-w-3xl text-sm">
                MUMBAI — An engineering graduate walked into a fintech interview yesterday and spoke in measured CAC, retention
                cohorts and LTV multiples instead of nervous chuckles. Panellists were seen reaching for water bottles.
              </p>
            </div>
            <div className="mt-8 grid gap-6 border-t-2 border-on-paper pt-6 md:grid-cols-3">
              {[
                ["Psychology corner", '"Tell me about yourself" answered in 90 seconds', "Experts baffled as applicant stops speaking at 88 seconds without mentioning school marks, birthplace, or a hobby of \"listening to music\"."],
                ["Miracle on 4th floor", "Recruiter calls back within 24 hours", "Shocking scenes as HR didn't need seven follow-up nudges. Offer letter sighted before weekend plans collapsed."],
                ["Police blotter", "Generic résumé clichés confiscated at border", 'Over 400 instances of "hard-working team player who thrives under pressure" replaced by verifiable contributions.'],
              ].map(([k, h, b]) => (
                <article key={h}>
                  <p className="font-mono text-[10px] font-bold text-pink">{k.toUpperCase()}</p>
                  <h4 className="mt-1 font-display text-xl leading-tight uppercase">{h}</h4>
                  <p className="mt-2 text-xs">{b}</p>
                </article>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-between gap-2 border-t-2 border-on-paper pt-3 font-mono text-[10px] font-bold">
              <span>PRINTED ON 100% RECYCLED REJECTION LETTERS</span>
              <span>APPROVED BY BOX OFFICE CENSORS</span>
            </div>
          </div>
          <p className="mt-4 text-center text-sm text-muted">The headlines we&apos;re working towards. Every single day.</p>
        </section>

        {/* Meet Naisha */}
        <section id="meet-naisha" className="scroll-mt-20 mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-card border-2 border-black bg-card shadow-[var(--shadow-pop-lg)]" aria-hidden>
            <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[11px]">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-pink" /> REC · Mock Round 1 · Role
              </span>
              <span>08:42</span>
            </div>
            <div className="relative grid aspect-video place-items-center bg-gradient-to-br from-violet/30 via-card to-pink/20">
              <div className="flex h-24 items-end gap-1.5">
                {[0.5, 0.8, 0.4, 1, 0.6, 0.9, 0.3, 0.7, 0.5].map((h, i) => (
                  <span
                    key={i}
                    className="animate-eq w-3 rounded-full bg-lime"
                    style={{ height: `${h * 100}%`, animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </div>
              <span className="absolute top-3 left-3 rounded bg-black/60 px-2 py-1 text-xs font-semibold">Naisha · AI interviewer</span>
              <div className="absolute inset-x-3 bottom-3 rounded-field bg-black/75 p-3 text-sm">
                <span className="font-bold text-gold">Naisha: </span>
                &ldquo;You said you &lsquo;led&rsquo; the checkout redesign. What trade-off did you make when engineering pushed back on
                latency?&rdquo;
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-xs">
              <span className="flex items-center gap-2 text-muted">
                <Icon name="mic" className="text-lime" /> Microphone active
              </span>
              <span className="rounded-md bg-lime px-3 py-1 font-bold text-on-accent">Done answering ↵</span>
            </div>
          </div>
          <div className="relative">
            <Chip tone="violet">Your AI mock interviewer</Chip>
            <h2 className="mt-3 font-display text-5xl leading-none text-fg-strong uppercase sm:text-6xl">
              She&apos;s polite.
              <br />
              <span className="text-pink">She&apos;s also relentless.</span>
            </h2>
            <p className="mt-4 text-fg">
              Naisha doesn&apos;t nod politely while you ramble about &ldquo;synergies&rdquo;. She behaves like the senior interviewer
              who has three more calls and zero patience for buzzwords.
            </p>
            <ol className="mt-6 space-y-3">
              {[
                ["Asks follow-ups when you're vague", '"We improved performance." Naisha: "By how much? Compared to what?"'],
                ["Asks for numbers. Every. Single. Time.", "Pushes you to quantify impact, scope and results."],
                ["Never shows up in your real interview", "Once you survive Naisha, real interviewers feel delightfully gentle."],
              ].map(([h, b], i) => (
                <li key={h} className="flex gap-4 rounded-card border border-line bg-card p-4">
                  <span className="font-display text-2xl text-lime">0{i + 1}</span>
                  <div>
                    <p className="font-bold text-fg-strong">{h}</p>
                    <p className="text-sm text-muted">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Sticker tone="gold" rotate={-4} className="mt-6">
              ★ Plot twist: she liked your answer
            </Sticker>
          </div>
        </section>

        {/* Tier list */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <p className="text-center">
            <Chip tone="pink">Meme format no. 02</Chip>
          </p>
          <h2 className="mt-3 text-center font-display text-5xl text-fg-strong uppercase">Interview prep, ranked</h2>
          <p className="mt-2 text-center text-muted">An objective tier list of everything you&apos;ve tried since updating your profile.</p>
          <div className="mt-8 space-y-3">
            {TIERS.map((t) => (
              <div key={t.t} className="flex overflow-hidden rounded-card border-2 border-black bg-card">
                <span className={cn("grid w-16 shrink-0 place-items-center font-display text-4xl text-on-accent sm:w-20", t.tone)}>{t.t}</span>
                <div className="p-4">
                  <p className="flex flex-wrap items-center gap-2 font-bold text-fg-strong">
                    {t.name} {t.badge && <Chip tone="dark">{t.badge}</Chip>}
                  </p>
                  <p className="mt-1 text-sm text-muted">{t.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <p className="text-center">
            <Chip tone="gold">No subscriptions • one-time pass</Chip>
          </p>
          <h2 className="mt-3 text-center font-display text-5xl text-fg-strong uppercase">Box office: get your pass</h2>
          <p className="mt-2 text-center text-muted">Pick your rehearsal pack. No dark patterns, no accidental auto-renewals.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRICING.map((p) => (
              <article
                key={p.name}
                className={cn(
                  "ticket-notch-x relative flex flex-col rounded-ticket p-6",
                  p.featured ? "bg-lime text-on-accent lg:-translate-y-3" : "bg-paper text-on-paper",
                )}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-black bg-pink px-3 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap">
                    ★ MOST POPULAR ★
                  </span>
                )}
                <p className="font-mono text-[10px] font-bold opacity-70">{p.pass}</p>
                <h3 className="font-display text-2xl uppercase">{p.name}</h3>
                <p className="mt-3 font-display text-5xl">{p.price}</p>
                <p className="text-xs opacity-80">{p.sub}</p>
                <ul className="mt-5 flex-1 space-y-2 border-t-2 border-dashed border-current/25 pt-4 text-sm">
                  {p.yes.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Icon name="check" className="text-[18px]" /> {f}
                    </li>
                  ))}
                  {p.no.map((f) => (
                    <li key={f} className="flex gap-2 line-through opacity-50">
                      <Icon name="close" className="text-[18px]" /> {f}
                    </li>
                  ))}
                </ul>
                <ButtonLink href="/start" variant={p.featured ? "dark" : "lime"} className="mt-6 w-full">
                  {p.cta}
                </ButtonLink>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted">
            💳 One-time payment when paid plans launch. No subscription. No &ldquo;forgot to cancel&rdquo; trauma.
          </p>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <p className="text-center">
            <Chip tone="sky">Curiosities &amp; scepticism</Chip>
          </p>
          <h2 className="mt-3 text-center font-display text-5xl text-fg-strong uppercase">Frequently asked questions</h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-card border border-line bg-card open:border-lime">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card p-5 font-bold text-fg-strong [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-lime transition-transform group-open:rotate-45" aria-hidden>
                    ✦
                  </span>
                </summary>
                <p className="px-5 pb-5 text-sm text-fg">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-lime px-4 py-20 text-on-accent sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-bold">★ FINAL TAKE • NO RETAKES ON PREMIERE NIGHT ★</p>
              <h2 className="mt-3 font-display text-6xl leading-none uppercase sm:text-7xl">The cameras are already rolling.</h2>
              <p className="mt-3 text-lg">Your next interview has paparazzi. Stop improvising. Walk in ready.</p>
            </div>
            <ButtonLink href="/start" size="lg" variant="dark" icon="upload_file" className="h-auto min-h-14 w-full border-black bg-black py-3 text-center text-lime whitespace-normal! sm:w-auto">
              Upload your CV — it&apos;s free
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter credits />
    </div>
  );
}
