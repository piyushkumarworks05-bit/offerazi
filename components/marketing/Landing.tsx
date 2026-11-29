/* eslint-disable react/no-unescaped-entities -- copy is pasted verbatim from Stitch; quotes render identically. */
import Link from "next/link";

/**
 * Landing page, copied exactly from Stitch 01-landing-page (code.html).
 * Only changes: links point to real pages, and the controls drawn inside the
 * "live call" preview picture are decorative (not clickable).
 */
export function Landing() {
  return (
    <div className="s01 bg-ink text-paper-fg font-sora antialiased selection:bg-limeAccent selection:text-ink-fg overflow-x-hidden filmi-grain">

{/* BEGIN: TopNav */}
<header className="sticky top-0 z-50 w-full bg-ink/95 backdrop-blur-md border-b border-paper-edge/10" data-purpose="header-navigation">
<div className="max-w-content mx-auto h-topbar px-page flex items-center justify-between">
{/* Brand Logo */}
<Link aria-label="Offerazi Home" className="flex items-center gap-2 group" href="/">
<span className="font-anton text-3xl tracking-wide text-paper-fg uppercase transition group-hover:text-limeAccent-fg">
          OFFERAZI
        </span>
{/* Neon Camera Flash Indicator Dot */}
<span className="relative flex h-3 w-3">
<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-limeAccent opacity-75"></span>
<span className="relative inline-flex rounded-full h-3 w-3 bg-limeAccent"></span>
</span>
</Link>
{/* Center Navigation Links */}
<nav aria-label="Main Navigation" className="hidden md:flex items-center space-x-8">
<a className="text-base font-medium text-paper-fg/80 hover:text-limeAccent-fg transition duration-fast" href="#how-it-works">How it works</a>
<a className="text-base font-medium text-paper-fg/80 hover:text-limeAccent-fg transition duration-fast" href="#arsenal">What you get</a>
<a className="text-base font-medium text-paper-fg/80 hover:text-limeAccent-fg transition duration-fast" href="#meet-naisha">Meet Naisha</a>
<a className="text-base font-medium text-paper-fg/80 hover:text-limeAccent-fg transition duration-fast" href="#pricing">Pricing</a>
<a className="text-base font-medium text-paper-fg/80 hover:text-limeAccent-fg transition duration-fast" href="#faq">FAQ</a>
</nav>
{/* Right Action CTA Buttons */}
<div className="flex items-center gap-6">
<Link className="hidden sm:inline-block text-base font-medium text-paper-fg hover:text-white-fg transition" href="/login">Log in</Link>
<Link className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-limeAccent text-ink-fg font-sora font-bold text-sm hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(198,255,61,0.3)]" href="/start">
          Upload your CV
        </Link>
</div>
</div>
</header>
{/* END: TopNav */}
<main>
{/* BEGIN: HeroSection */}
<section className="relative min-h-[calc(100vh-72px)] flex items-center justify-center overflow-hidden py-16 lg:py-24" data-purpose="hero-banner">
{/* Filmi Retro Dynamic Sunburst Background (Pink/Magenta Rays) */}
<div className="absolute inset-0 flex items-center justify-center pointer-events-none">
<div className="w-[1200px] h-[1200px] rounded-full hero-sunburst sunburst-mask filter blur-[1px] transform scale-125 opacity-30 md:opacity-40 animate-pulse duration-1000"></div>
<div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/80 to-ink"></div>
</div>
{/* Floating Camera Flash Stars & Filmi Accents */}
<div className="absolute top-16 left-12 text-limeAccent-fg font-anton text-2xl select-none animate-bounce duration-slow">✦</div>
<div className="absolute top-36 right-16 text-pinkAccent-fg font-anton text-4xl select-none animate-pulse">★</div>
<div className="absolute bottom-24 left-24 text-goldAccent-fg font-anton text-3xl select-none">✦</div>
<div className="relative max-w-content mx-auto px-page w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
{/* Left Column: Poster Headlines & CTA */}
<div className="lg:col-span-7 flex flex-col items-start z-10">
{/* Filmi Kicker Pill Badge */}
<div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-goldAccent text-ink-fg font-anton tracking-caps text-xs md:text-sm uppercase mb-6 shadow-md border-2 border-black-edge rotate-[-1.5deg] hover:rotate-0 transition">
<span>★</span> NOW SHOWING: YOUR NEXT JOB <span>★</span>
</div>
{/* Giant Staggered Anton Display Headline */}
<h1 className="font-anton uppercase tracking-tight text-white-fg leading-[0.88] text-display mb-6 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
<span className="block text-paper-fg">LIGHTS.</span>
<span className="block text-limeAccent-fg hover:text-pinkAccent-fg transition-colors">CAMERA.</span>
<span className="block text-paper-fg">HIRED.</span>
</h1>
{/* Sora Subtitle */}
<p className="font-sora text-paper-fg/90 text-lg sm:text-xl lg:text-2xl font-light max-w-xl leading-relaxed mb-8">
            Your interview is a premiere. We’re the rehearsal, the gossip column and the critic. Paste one job and walk in with the script.
          </p>
{/* CTA Button Group */}
<div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-6">
<Link className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-limeAccent text-ink-fg font-anton text-xl tracking-wide uppercase hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-[0_15px_30px_rgba(198,255,61,0.25)] border-2 border-limeAccent" href="/start">
              Upload your CV — it's free
            </Link>
<a className="inline-flex items-center justify-center px-8 py-4 rounded-xl border-2 border-paper-edge/30 text-paper-fg font-sora font-semibold text-base hover:bg-paper/10 hover:border-paper-edge transition-all" href="#how-it-works">
              See how it works
            </a>
</div>
{/* Assurance Hook */}
<div className="flex items-center gap-2 text-paper-fg/60 text-sm font-medium">
<span className="inline-block w-2 h-2 rounded-full bg-limeAccent"></span>
            No card. No cheating. Just suspiciously well-prepared you.
          </div>
</div>
{/* Right Column: Layered Cinematic Graphic Collage */}
<div className="lg:col-span-5 relative flex justify-center items-center z-10 mt-6 lg:mt-0">
<div className="relative w-full max-w-[420px] sm:max-w-[480px]">
{/* Background Scalloped Ticket Stub Behind Main Card */}
<div className="absolute -top-10 -right-4 w-72 h-44 bg-violetAccent text-ink-fg p-4 rounded-2xl rotate-6 shadow-xl border-2 border-ink-edge ticket-edge flex flex-col justify-between hidden sm:flex">
<div className="flex justify-between items-center text-xs font-anton tracking-widest text-ink-fg/70">
<span>ROW A • SEAT 01</span>
<span>BOX OFFICE PASS</span>
</div>
<div className="font-anton text-2xl uppercase tracking-wide leading-tight">
                ADMIT ONE • OFFERAZI
              </div>
<div className="h-6 w-full barcode-strip rounded-sm opacity-80"></div>
</div>
{/* Main Overview Candidate Card */}
<div className="relative bg-paper text-ink-fg p-6 sm:p-8 rounded-3xl shadow-2xl border-4 border-ink-edge rotate-[-2.5deg] hover:rotate-0 transition-transform duration-base">
{/* Card Header */}
<div className="flex items-center justify-between border-b-2 border-ink-edge pb-4 mb-4">
<div>
<span className="text-xs uppercase font-anton tracking-caps text-ink-fg/60 block">Target Role</span>
<span className="text-lg font-bold font-sora text-ink-fg">Paisa Labs • Product Analyst</span>
</div>
{/* Readiness Score Badge */}
<div className="flex flex-col items-end">
<span className="text-xs uppercase font-bold tracking-caps text-pink-deep-fg">Readiness</span>
<span className="font-unbounded font-black text-3xl sm:text-4xl text-ink-fg leading-none">92<span className="text-sm font-bold text-ink-fg/60">/100</span></span>
</div>
</div>
{/* Mini Mock Box-Office Roast Receipt Inside Card */}
<div className="bg-ink/5 p-4 rounded-xl border border-dashed border-ink-edge/30 mb-4 space-y-3 font-sora text-xs">
<div className="flex justify-between items-center font-bold">
<span className="uppercase font-anton text-sm tracking-caps text-ink-fg">ROAST RECEIPT: LIVE DRILL</span>
<span className="text-xs bg-pink-deep text-white-fg px-2 py-1 rounded font-mono">STRICT MODE</span>
</div>
<div className="flex justify-between text-ink-fg/80 pt-1 border-t border-ink-edge/10">
<span>Leading Role:</span>
<span className="font-semibold text-ink-fg">The Delivery Guy</span>
</div>
<div className="flex justify-between text-ink-fg/80">
<span>STAR Framework Adherence:</span>
<span className="font-semibold text-green-700">94% Solid</span>
</div>
<div className="flex justify-between text-ink-fg/80">
<span>Filler words ("Basically"):</span>
<span className="font-semibold text-pink-ink-fg">Count: 14</span>
</div>
<div className="flex justify-between text-ink-fg/80">
<span>Company Revenue Model cited:</span>
<span className="font-semibold text-ink-fg">Accurate (Series B)</span>
</div>
</div>
{/* Barcode & Stamp Footer */}
<div className="flex items-center justify-between pt-2">
<div className="w-36 h-8 barcode-strip rounded opacity-90"></div>
<div className="font-anton text-xs uppercase px-3 py-1 bg-ink text-limeAccent-fg rounded tracking-caps">
                  VERIFIED CANDIDATE
                </div>
</div>
{/* Tilted Vibrant Pop-Culture Sticker Badges Overlaid */}
<div className="absolute -top-5 -left-4 px-4 py-2 bg-pink-deep text-white-fg font-anton text-xs sm:text-sm tracking-caps uppercase rounded-lg shadow-lg rotate-[-7deg] border-2 border-ink-edge">
                ★ PREMIERE IN 4 DAYS
              </div>
<div className="absolute -bottom-4 right-6 px-4 py-2 bg-limeAccent text-ink-fg font-anton text-xs sm:text-sm tracking-caps uppercase rounded-lg shadow-lg rotate-[6deg] border-2 border-ink-edge">
                0 FAKE FACTS
              </div>
<div className="absolute top-1/2 -right-6 px-3 py-1 bg-goldAccent text-ink-fg font-anton text-xs tracking-caps uppercase rounded-md shadow-md rotate-[-4deg] border-2 border-ink-edge hidden sm:block">
                SHE NOTICES 👀
              </div>
</div>
</div>
</div>
</div>
</section>
{/* END: HeroSection */}
{/* BEGIN: DreadTicker */}
<section className="relative bg-pinkAccent text-ink-fg overflow-hidden py-4 border-y-4 border-ink-edge z-20" data-purpose="dread-ticker">
{/* Animated Marquee Strip */}
<div className="flex whitespace-nowrap overflow-hidden select-none">
<div className="animate-marquee font-anton uppercase text-2xl sm:text-3xl tracking-wide flex items-center gap-6">
<span>TELL ME ABOUT YOURSELF</span>
<span className="text-white-fg text-xl">✦</span>
<span>WHY SHOULD WE HIRE YOU?</span>
<span className="text-white-fg text-xl">✦</span>
<span>WHERE DO YOU SEE YOURSELF IN 5 YEARS?</span>
<span className="text-white-fg text-xl">✦</span>
<span>WE'LL GET BACK TO YOU</span>
<span className="text-white-fg text-xl">✦</span>
<span>UNDER PROCESS</span>
<span className="text-white-fg text-xl">✦</span>
<span>GHOSTED</span>
<span className="text-white-fg text-xl">✦</span>
<span>TELL ME ABOUT YOURSELF</span>
<span className="text-white-fg text-xl">✦</span>
<span>WHY SHOULD WE HIRE YOU?</span>
<span className="text-white-fg text-xl">✦</span>
<span>WHAT ARE YOUR SALARY EXPECTATIONS?</span>
<span className="text-white-fg text-xl">✦</span>
</div>
</div>
</section>
{/* Sub-Ticker Witty Punchline */}
<div className="bg-ink py-4 text-center border-b border-paper-edge/10" data-purpose="dread-ticker-caption">
<p className="font-sora text-paper-fg/70 text-sm sm:text-base font-normal tracking-wide">
        Every line you've ever dreaded. <span className="text-limeAccent-fg font-semibold">Rehearsed until it’s boring.</span>
</p>
</div>
{/* END: DreadTicker */}
{/* BEGIN: TheOneLiner */}
<section className="py-24 sm:py-32 bg-ink text-center px-6 relative" data-purpose="manifesto-statement">
<div className="max-w-5xl mx-auto flex flex-col items-center">
{/* Giant High-Contrast Two-Liner Headline */}
<h2 className="font-anton uppercase text-display leading-[0.92] tracking-normal text-paper-fg mb-6">
          YOU DON'T NEED LUCK.<br />
<span className="text-limeAccent-fg hover:text-white-fg transition duration-base">YOU NEED A REHEARSAL.</span>
</h2>
{/* Sora Subline */}
<p className="font-sora text-paper-fg/80 text-xl sm:text-2xl font-light max-w-2xl">
          Offerazi preps you for <span className="text-white-fg font-semibold underline decoration-goldAccent-fg decoration-2">one specific job</span>, end to end.
        </p>
</div>
</section>
{/* END: TheOneLiner */}
{/* BEGIN: HowItWorks */}
<section className="py-24 lg:py-28 px-page max-w-content mx-auto" data-purpose="shoot-schedule" id="how-it-works">
{/* Section Title with Clapboard Badge */}
<div className="flex flex-col sm:flex-row sm:items-end justify-between mb-16 border-b-2 border-paper-edge/10 pb-6 gap-4">
<div>
<div className="flex items-center gap-3 text-goldAccent-fg font-anton tracking-caps text-sm uppercase mb-2">
<span className="text-xl">🎬</span> THE PRODUCTION BLUEPRINT
          </div>
<h2 className="font-anton uppercase text-h1 text-white-fg tracking-wide">
            THE SHOOT SCHEDULE
          </h2>
</div>
<p className="font-sora text-paper-fg/60 text-sm sm:text-base max-w-md">
          Three crisp takes before release day. From blind spots to standing ovation.
        </p>
</div>
{/* 3 Giant Scalloped Ticket Cards */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
{/* Ticket 01: Drop the evidence */}
<div className="relative bg-paper text-ink-fg rounded-3xl p-8 shadow-2xl border-4 border-ink-edge flex flex-col justify-between ticket-edge hover:-translate-y-2 transition-transform duration-base">
<div>
{/* Ticket Top Notch Details */}
<div className="flex justify-between items-start border-b-2 border-dashed border-ink-edge/30 pb-4 mb-6">
<span className="font-anton text-3xl text-goldAccent-fg bg-ink px-3 py-1 rounded-lg tracking-wider">TAKE 01</span>
<span className="font-unbounded text-xs font-bold text-ink-fg/50 uppercase tracking-caps">ADMIT ONE</span>
</div>
<h3 className="font-anton uppercase text-3xl text-ink-fg leading-tight mb-3">
              DROP THE EVIDENCE
            </h3>
<p className="font-sora text-ink-fg/80 text-base leading-relaxed mb-6">
              Your current CV, the LinkedIn job link, and the company URL. Nothing else. No 40-question personality quizzes.
            </p>
</div>
<div>
<div className="bg-goldAccent/20 p-4 rounded-xl border border-goldAccent/40 mb-6 font-mono text-xs text-ink-fg/90 flex items-center gap-2">
<span className="font-bold text-ink-fg">INPUT:</span> PDF + Job URL (under 30 sec)
            </div>
{/* Barcode Footer */}
<div className="h-8 barcode-strip w-full rounded opacity-80"></div>
</div>
</div>
{/* Ticket 02: We go full paparazzi */}
<div className="relative bg-limeAccent text-ink-fg rounded-3xl p-8 shadow-2xl border-4 border-ink-edge flex flex-col justify-between ticket-edge hover:-translate-y-2 transition-transform duration-base md:-translate-y-4">
<div>
{/* Ticket Top Notch Details */}
<div className="flex justify-between items-start border-b-2 border-dashed border-ink-edge/30 pb-4 mb-6">
<span className="font-anton text-3xl text-limeAccent-fg bg-ink px-3 py-1 rounded-lg tracking-wider">TAKE 02</span>
<span className="font-unbounded text-xs font-bold text-ink-fg/70 uppercase tracking-caps">VIP PASS</span>
</div>
<h3 className="font-anton uppercase text-3xl text-ink-fg leading-tight mb-3">
              WE GO FULL PAPARAZZI
            </h3>
<p className="font-sora text-ink-fg/90 text-base leading-relaxed mb-6">
              Résumé rewrite mapped 1:1 to hiring manager KPIs. Dossier on the founders, tech stack, leaked questions, and dirty laundry.
            </p>
</div>
<div>
<div className="bg-ink text-limeAccent-fg p-4 rounded-xl mb-6 font-mono text-xs flex items-center justify-between font-bold">
<span>OUTPUT: 8-PAGE INTEL BIBLE</span>
<span>⚡ 120s</span>
</div>
{/* Barcode Footer */}
<div className="h-8 barcode-strip w-full rounded opacity-80"></div>
</div>
</div>
{/* Ticket 03: Face Naisha */}
<div className="relative bg-pink-deep text-white-fg rounded-3xl p-8 shadow-2xl border-4 border-ink-edge flex flex-col justify-between ticket-edge hover:-translate-y-2 transition-transform duration-base">
<div>
{/* Ticket Top Notch Details */}
<div className="flex justify-between items-start border-b-2 border-dashed border-white-edge/30 pb-4 mb-6">
<span className="font-anton text-3xl text-pinkAccent-fg bg-white px-3 py-1 rounded-lg tracking-wider">TAKE 03</span>
<span className="font-unbounded text-xs font-bold text-white-fg/70 uppercase tracking-caps">FINAL CUT</span>
</div>
<h3 className="font-anton uppercase text-3xl text-white-fg leading-tight mb-3">
              FACE NAISHA
            </h3>
<p className="font-sora text-white-fg text-base leading-relaxed mb-6">
              Two live mock rounds with our relentless AI interviewer. Role round + culture check, followed by an unapologetic box-office roast receipt.
            </p>
</div>
<div>
<div className="bg-black/30 p-4 rounded-xl border border-white-edge/20 mb-6 font-mono text-xs text-white-fg flex items-center justify-between">
<span>FORMAT: 15-MIN WEBCAM DRILL</span>
<span>🎙️ REC</span>
</div>
{/* Barcode Footer */}
<div className="h-8 barcode-strip-light w-full rounded opacity-80"></div>
</div>
</div>
</div>
</section>
{/* END: HowItWorks */}
{/* BEGIN: WhatYouGetArsenal */}
<section className="py-24 lg:py-28 px-page max-w-content mx-auto" data-purpose="product-arsenal" id="arsenal">
{/* Section Header */}
<div className="mb-16">
<span className="text-limeAccent-fg font-anton tracking-caps text-sm uppercase block mb-2">★ FEATURE SHOWCASE ★</span>
<h2 className="font-anton uppercase text-h1 text-white-fg tracking-wide">
          NOW SHOWING: THE ARSENAL
        </h2>
<p className="font-sora text-paper-fg/70 text-base max-w-2xl mt-3">
          Six weapons engineered specifically so you walk in knowing more about their business than the junior interviewer across the screen.
        </p>
</div>
{/* 6 Bold Flat Color Posters Grid */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
{/* Poster 1: Pink */}
<div className="bg-pink-deep text-white-fg p-8 rounded-3xl border-4 border-ink-edge flex flex-col justify-between min-h-[340px] relative overflow-hidden group shadow-xl hover:-translate-y-1 transition">
<div>
<span className="inline-block px-3 py-1 bg-ink text-white-fg font-anton text-xs uppercase rounded-md tracking-caps mb-4 border border-white-edge/20">
              01 • RESUME REWRITE
            </span>
<h3 className="font-anton uppercase text-3xl leading-tight text-white-fg mb-3">
              MAKEOVER, NOT A FAKE-OVER
            </h3>
<p className="font-sora text-white-fg text-sm leading-relaxed">
              Your real experience rewritten with punchy STAR metrics for this exact role. Every single bullet point backed by facts.
            </p>
</div>
<div className="pt-6 flex justify-between items-center">
<span className="inline-block bg-limeAccent text-ink-fg font-anton text-xs uppercase px-3 py-1 rounded shadow rotate-[-2deg]">
              Zero fake facts.
            </span>
<span aria-hidden="true" data-n="#01" className="font-unbounded font-black text-4xl text-black-fg/20 before:content-[attr(data-n)]"></span>
</div>
</div>
{/* Poster 2: Gold */}
<div className="bg-goldAccent text-ink-fg p-8 rounded-3xl border-4 border-ink-edge flex flex-col justify-between min-h-[340px] relative overflow-hidden group shadow-xl hover:-translate-y-1 transition">
<div>
<span className="inline-block px-3 py-1 bg-ink text-goldAccent-fg font-anton text-xs uppercase rounded-md tracking-caps mb-4">
              02 • COMPANY DOSSIER
            </span>
<h3 className="font-anton uppercase text-3xl leading-tight text-ink-fg mb-3">
              THE COMPANY EXCLUSIVE
            </h3>
<p className="font-sora text-ink-fg/80 text-sm leading-relaxed">
              Founders, cap table, competitor threats, revenue drivers, and what they just announced last Tuesday. All cited with sources.
            </p>
</div>
<div className="pt-6 flex justify-between items-center">
<span className="inline-block bg-ink text-white-fg font-anton text-xs uppercase px-3 py-1 rounded shadow rotate-[2deg]">
              Gossip, but cited.
            </span>
<span aria-hidden="true" data-n="#02" className="font-unbounded font-black text-4xl text-black-fg/20 before:content-[attr(data-n)]"></span>
</div>
</div>
{/* Poster 3: Violet */}
<div className="bg-violet-deep text-white-fg p-8 rounded-3xl border-4 border-ink-edge flex flex-col justify-between min-h-[340px] relative overflow-hidden group shadow-xl hover:-translate-y-1 transition">
<div>
<span className="inline-block px-3 py-1 bg-white text-violet-deep-fg font-anton text-xs uppercase rounded-md tracking-caps mb-4">
              03 • QUESTION VAULT
            </span>
<h3 className="font-anton uppercase text-3xl leading-tight text-white-fg mb-3">
              THE SCRIPT LEAKED
            </h3>
<p className="font-sora text-white-fg text-sm leading-relaxed">
              Questions this firm actually grilled people on over the last 90 days, cross-referenced with your CV’s exact vulnerabilities.
            </p>
</div>
<div className="pt-6 flex justify-between items-center">
<span className="inline-block bg-pink-deep text-white-fg font-anton text-xs uppercase px-3 py-1 rounded shadow rotate-[-3deg]">
              Legally leaked.
            </span>
<span aria-hidden="true" data-n="#03" className="font-unbounded font-black text-4xl text-black-fg/20 before:content-[attr(data-n)]"></span>
</div>
</div>
{/* Poster 4: Lime */}
<div className="bg-limeAccent text-ink-fg p-8 rounded-3xl border-4 border-ink-edge flex flex-col justify-between min-h-[340px] relative overflow-hidden group shadow-xl hover:-translate-y-1 transition">
<div>
<span className="inline-block px-3 py-1 bg-ink text-limeAccent-fg font-anton text-xs uppercase rounded-md tracking-caps mb-4">
              04 • DRILL STUDIO
            </span>
<h3 className="font-anton uppercase text-3xl leading-tight text-ink-fg mb-3">
              REHEARSAL ROOM
            </h3>
<p className="font-sora text-ink-fg/85 text-sm leading-relaxed">
              Voice and text practice for tough situational prompts. Immediate STAR framework score and suggested script upgrades.
            </p>
</div>
<div className="pt-6 flex justify-between items-center">
<span className="inline-block bg-white text-ink-fg font-anton text-xs uppercase px-3 py-1 rounded shadow rotate-[3deg] border border-ink-edge">
              Unlimited retakes.
            </span>
<span aria-hidden="true" data-n="#04" className="font-unbounded font-black text-4xl text-black-fg/20 before:content-[attr(data-n)]"></span>
</div>
</div>
{/* Poster 5: Sky */}
<div className="bg-skyAccent text-ink-fg p-8 rounded-3xl border-4 border-ink-edge flex flex-col justify-between min-h-[340px] relative overflow-hidden group shadow-xl hover:-translate-y-1 transition">
<div>
<span className="inline-block px-3 py-1 bg-ink text-skyAccent-fg font-anton text-xs uppercase rounded-md tracking-caps mb-4">
              05 • INTERVIEW SIMULATION
            </span>
<h3 className="font-anton uppercase text-3xl leading-tight text-ink-fg mb-3">
              FACE NAISHA
            </h3>
<p className="font-sora text-ink-fg/85 text-sm leading-relaxed">
              A 15-minute simulated video interview with our sharp corporate interviewer. Real facial micro-reactions, real follow-up probes.
            </p>
</div>
<div className="pt-6 flex justify-between items-center">
<span className="inline-block bg-ink text-limeAccent-fg font-anton text-xs uppercase px-3 py-1 rounded shadow rotate-[-2deg]">
              She notices everything.
            </span>
<span aria-hidden="true" data-n="#05" className="font-unbounded font-black text-4xl text-black-fg/20 before:content-[attr(data-n)]"></span>
</div>
</div>
{/* Poster 6: Orange */}
<div className="bg-orange-deep text-white-fg p-8 rounded-3xl border-4 border-ink-edge flex flex-col justify-between min-h-[340px] relative overflow-hidden group shadow-xl hover:-translate-y-1 transition">
<div>
<span className="inline-block px-3 py-1 bg-ink text-white-fg font-anton text-xs uppercase rounded-md tracking-caps mb-4">
              06 • THE VERDICT
            </span>
<h3 className="font-anton uppercase text-3xl leading-tight text-white-fg mb-3">
              BOX OFFICE REPORT
            </h3>
<p className="font-sora text-white-fg text-sm leading-relaxed">
              A cinema roast receipt: pacing breakdown, filler words counted, clarity score, and the exact 3 fixes to make before 9 a.m.
            </p>
</div>
<div className="pt-6 flex justify-between items-center">
<span className="inline-block bg-paper text-ink-fg font-anton text-xs uppercase px-3 py-1 rounded shadow rotate-[2deg] border border-ink-edge">
              "Basically" × 14. We counted.
            </span>
<span aria-hidden="true" data-n="#06" className="font-unbounded font-black text-4xl text-black-fg/20 before:content-[attr(data-n)]"></span>
</div>
</div>
</div>
</section>
{/* END: WhatYouGetArsenal */}
{/* BEGIN: TabloidFrontPage */}
<section className="py-24 bg-ink border-y-4 border-ink-edge/40" data-purpose="tabloid-newspaper-spread">
<div className="max-w-content mx-auto px-page">
{/* Authentic Desi Newspaper Broadsheet Container */}
<div className="newspaper-texture text-ink-fg p-8 sm:p-12 md:p-16 rounded-3xl border-8 border-ink-edge shadow-[0_25px_60px_rgba(0,0,0,0.7)] relative">
{/* Newspaper Masthead Header */}
<div className="text-center border-b-4 border-ink-edge pb-6 mb-6">
<div className="flex justify-between items-center text-xs font-bold uppercase tracking-caps border-b border-ink-edge pb-1 mb-2 font-sora">
<span>VOL. 1 • NO. 42</span>
<span>LATE CITY EXTRA EDITION</span>
<span>WEATHER: HIGH CHANCE OF OFFERS</span>
</div>
<h2 className="font-anton uppercase text-display tracking-tight text-ink-fg">
              THE DAILY OFFERAZI
            </h2>
<p className="font-sora text-xs sm:text-sm font-semibold italic text-ink-fg/70 tracking-widest mt-1">
              "ALL THE GOSSIP, NONE OF THE SWEATING." • PUBLISHED DAILY FROM THE INTERVIEW TRENCHES
            </p>
</div>
{/* Tabloid Top Main Banner Story */}
<div className="border-b-4 border-ink-edge pb-8 mb-8">
<div className="bg-pink-deep text-white-fg font-anton text-sm uppercase px-3 py-1 inline-block mb-3">
              FRONT PAGE EXCLUSIVE
            </div>
<h3 className="font-anton uppercase text-h1 leading-[0.9] text-ink-fg mb-4">
              LOCAL CANDIDATE STUNS PANEL WITH ACTUAL NUMBERS
            </h3>
<p className="font-sora text-base sm:text-lg text-ink-fg/90 font-medium leading-relaxed max-w-4xl">
              MUMBAI — An engineering graduate walked into a tier-1 fintech interview yesterday and spoke exclusively in measured CAC, retention cohorts, and LTV multiples instead of nervous chuckles. Panellists were seen reaching for water bottles.
            </p>
</div>
{/* Multi-column Tabloid Secondary Stories */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-b-2 border-ink-edge pb-8 mb-6">
{/* Col 1 */}
<div className="md:border-r-2 md:border-ink-edge md:pr-6">
<span className="text-xs font-bold uppercase tracking-caps text-pink-deep-fg block mb-1">PSYCHOLOGY CORNER</span>
<h4 className="font-anton text-2xl uppercase leading-tight text-ink-fg mb-2">
                "TELL ME ABOUT YOURSELF" ANSWERED IN 90 SECONDS
              </h4>
<p className="font-sora text-sm text-ink-fg/80 leading-snug">
                Experts completely baffled as applicant stops speaking at 88 seconds without mentioning high school marks, birthplace, or hobbies of "listening to music".
              </p>
</div>
{/* Col 2 */}
<div className="md:border-r-2 md:border-ink-edge md:pr-6">
<span className="text-xs font-bold uppercase tracking-caps text-green-700 block mb-1">MIRACLE ON 4TH FLOOR</span>
<h4 className="font-anton text-2xl uppercase leading-tight text-ink-fg mb-2">
                RECRUITER CALLS BACK WITHIN 24 HOURS
              </h4>
<p className="font-sora text-sm text-ink-fg/80 leading-snug">
                Shocking scenes inside candidate’s living room as HR didn't require seven follow-up nudges. Offer letter sighted before weekend plans collapsed.
              </p>
</div>
{/* Col 3 */}
<div>
<span className="text-xs font-bold uppercase tracking-caps text-violet-deep-fg block mb-1">POLICE BLOTTER</span>
<h4 className="font-anton text-2xl uppercase leading-tight text-ink-fg mb-2">
                GENERIC RESUME CLICHÉS CONFISCATED AT BORDER
              </h4>
<p className="font-sora text-sm text-ink-fg/80 leading-snug">
                Over 400 instances of "Hard-working team player who thrives under pressure" incinerated on spot. Replaced by verifiable revenue contributions.
              </p>
</div>
</div>
{/* Authenticity Stamp & Bottom Label */}
<div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-sora text-ink-fg/60 font-semibold uppercase">
<div>PRINTED ON 100% RECYCLED REJECTION LETTERS</div>
<div className="px-4 py-2 border-2 border-dashed border-ink-edge/40 text-ink-fg font-anton tracking-wider text-sm rotate-1">
              APPROVED BY BOX OFFICE CENSORS
            </div>
</div>
</div>
<div className="text-center mt-6">
<p className="font-sora text-paper-fg/50 text-sm tracking-wide">
            The headlines we're working towards. Every single day.
          </p>
</div>
</div>
</section>
{/* END: TabloidFrontPage */}
{/* BEGIN: MeetNaisha */}
<section className="py-24 lg:py-28 px-page max-w-content mx-auto" data-purpose="ai-interviewer-showcase" id="meet-naisha">
<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
{/* Left Column: Realistic Video Call Interface with Naisha */}
<div className="lg:col-span-7">
<div className="relative rounded-3xl bg-neutral-900 border-4 border-ink-edge shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden">
{/* Video Window Top Bar */}
<div className="bg-neutral-950 px-6 py-4 flex items-center justify-between border-b border-white-edge/10">
<div className="flex items-center gap-3">
<span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600 text-white-fg font-mono text-xs font-bold tracking-wider">
<span aria-hidden="true" className="w-2 h-2 rounded-full bg-white animate-pulse"></span> REC
                </span>
<span className="text-xs font-sora text-white-fg/80 font-medium hidden sm:inline">Mock Round 1 • Product Strategy</span>
</div>
<div className="flex items-center gap-3 text-xs font-mono text-white-fg/60">
<span className="text-limeAccent-fg font-bold">1080p 60fps</span>
<span>08:42</span>
</div>
</div>
{/* Webcam Feed Container */}
<div className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden bg-black flex items-center justify-center">
{/* eslint-disable-next-line @next/next/no-img-element */}
<img alt="Naisha AI Interviewer" className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-slow" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDITll1qmbxHUhM7avQUTk5lOqqzO41wwlBntvIaWHO-3GEm_nvTKciA5VQMW2OzcMasr5wcPb5EDJ4lQt9pRBn8cCVm_z5XAb39hMIUqMDtocXDNqGTQYLyYvPc44ZiVrGLfawRT6tRdYd8PyPFFrbef43mZgsIYZ8rdieiEE2mse4eNh0q6SDJTwxcmOrNKut-DeZ8tjl2uxMdR0IWM0aywzGy4m0zz75Ns_nRZo" />
{/* Active Speaker HUD Overlay */}
<div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-2 rounded-lg border border-white-edge/10 flex items-center gap-2">
<span className="w-2.5 h-2.5 rounded-full bg-limeAccent"></span>
<span className="text-xs font-sora font-semibold text-white-fg">Naisha (VP of Product)</span>
</div>
{/* Audio Waveform Live Indicator */}
<div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-2 rounded-lg border border-white-edge/10 flex items-center gap-1">
<span className="w-1 h-3 bg-limeAccent rounded-full animate-bounce"></span>
<span className="w-1 h-5 bg-limeAccent rounded-full animate-bounce" style={{animationDelay: "0.1s"}}></span>
<span className="w-1 h-2 bg-limeAccent rounded-full animate-bounce" style={{animationDelay: "0.2s"}}></span>
<span className="w-1 h-4 bg-limeAccent rounded-full animate-bounce" style={{animationDelay: "0.3s"}}></span>
</div>
{/* Dynamic Subtitle Bar (Naisha's Tough Follow-up) */}
<div className="absolute bottom-5 inset-x-5 bg-black/85 backdrop-blur-md text-white-fg px-6 py-3 rounded-xl border border-white-edge/20 shadow-xl">
<span className="text-pinkAccent-fg font-anton text-xs uppercase tracking-caps block mb-0.5">Naisha's Probe:</span>
<p className="font-sora text-sm sm:text-base font-medium">
                  "You said you ‘led’ the checkout redesign. What exact trade-off did you make when engineering pushed back on latency?"
                </p>
</div>
</div>
{/* Video Call Bottom Controls Tray */}
<div className="bg-neutral-950 px-6 py-4 flex items-center justify-between border-t border-white-edge/10">
<div className="flex items-center gap-4 text-paper-fg/80">
<span aria-hidden="true" className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white-fg transition">
                  🎤
                </span>
<span aria-hidden="true" className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white-fg transition">
                  📹
                </span>
<span className="text-xs font-sora text-white-fg/50 hidden sm:inline">Microphone active</span>
</div>
{/* End Call / Next Question CTA */}
<div className="flex items-center gap-3">
<span aria-hidden="true" className="px-4 py-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white-fg font-sora text-xs font-bold transition">
                  Leave Drill
                </span>
<span aria-hidden="true" className="px-6 py-2 rounded-lg bg-limeAccent text-ink-fg font-sora text-xs font-bold hover:bg-white transition">
                  Submit Answer ↵
                </span>
</div>
</div>
</div>
</div>
{/* Right Column: Naisha Persona & Highlights */}
<div className="lg:col-span-5 flex flex-col items-start">
<div className="inline-block px-3 py-1 bg-limeAccent text-ink-fg font-anton text-xs uppercase tracking-caps rounded mb-3">
            YOUR AI MOCK INTERVIEWER
          </div>
<h2 className="font-anton uppercase text-h1 text-white-fg leading-[0.95] mb-6">
            SHE'S POLITE.<br />
<span className="text-pinkAccent-fg">SHE'S ALSO RELENTLESS.</span>
</h2>
<p className="font-sora text-paper-fg/80 text-base sm:text-lg mb-8 leading-relaxed">
            Naisha doesn't nod politely while you ramble about "synergies". She behaves like the senior partner who has three more calls and zero patience for buzzwords.
          </p>
{/* 3 Crisp Sora Bullet Cards */}
<div className="w-full space-y-4 mb-8">
<div className="bg-paper/5 border border-paper-edge/10 p-4 rounded-2xl flex items-start gap-3">
<span className="text-pinkAccent-fg font-anton text-lg">01</span>
<div>
<h4 className="font-sora font-bold text-white-fg text-base">Asks follow-ups when you're vague</h4>
<p className="text-paper-fg/70 text-sm">"We improved performance." Naisha: "By what percent? Over what sample size?"</p>
</div>
</div>
<div className="bg-paper/5 border border-paper-edge/10 p-4 rounded-2xl flex items-start gap-3">
<span className="text-goldAccent-fg font-anton text-lg">02</span>
<div>
<h4 className="font-sora font-bold text-white-fg text-base">Asks for numbers. Every. Single. Time.</h4>
<p className="text-paper-fg/70 text-sm">Forces you to quantify revenue impact, churn saved, or team velocity gained.</p>
</div>
</div>
<div className="bg-paper/5 border border-paper-edge/10 p-4 rounded-2xl flex items-start gap-3">
<span className="text-limeAccent-fg font-anton text-lg">03</span>
<div>
<h4 className="font-sora font-bold text-white-fg text-base">Never shows up in your real interview</h4>
<p className="text-paper-fg/70 text-sm">Because once you survive Naisha, real human interviewers feel delightfully gentle.</p>
</div>
</div>
</div>
{/* Tilted Pop Sticker */}
<div className="px-4 py-2 bg-goldAccent text-ink-fg font-anton text-sm tracking-caps uppercase rounded-xl shadow-lg rotate-[-3deg] border-2 border-ink-edge">
            ★ PLOT TWIST: SHE LIKED YOUR ANSWER
          </div>
</div>
</div>
</section>
{/* END: MeetNaisha */}
{/* BEGIN: TierList */}
<section className="py-24 lg:py-28 px-page max-w-content mx-auto" data-purpose="tier-list-comparison">
{/* Tier List Header */}
<div className="text-center max-w-2xl mx-auto mb-16">
<span className="text-pinkAccent-fg font-anton tracking-caps text-sm uppercase">MEME FORMAT NO. 02</span>
<h2 className="font-anton uppercase text-h1 text-white-fg tracking-wide mt-1">
          INTERVIEW PREP, RANKED
        </h2>
<p className="font-sora text-paper-fg/70 text-base mt-2">
          An objective tier list of everything you've tried since updating your LinkedIn status.
        </p>
</div>
{/* Meme Tier List Grid */}
<div className="max-w-4xl mx-auto bg-ink border-4 border-ink-edge rounded-3xl overflow-hidden shadow-2xl space-y-2">
{/* S-Tier Row: Offerazi */}
<div className="flex flex-col sm:flex-row items-stretch bg-paper/5 border-2 border-limeAccent/60 rounded-2xl overflow-hidden hover:bg-paper/10 transition">
<div className="bg-limeAccent text-ink-fg font-anton text-4xl sm:text-5xl px-8 py-6 flex items-center justify-center min-w-[120px] border-b sm:border-b-0 sm:border-r-4 border-ink-edge">
            S
          </div>
<div className="p-6 flex-1 flex flex-col justify-center">
<div className="flex items-center gap-3">
<h3 className="font-anton text-2xl uppercase text-limeAccent-fg tracking-wide">Offerazi</h3>
<span className="text-xs bg-limeAccent/20 text-limeAccent-fg px-3 py-1 rounded font-bold uppercase">God Tier</span>
</div>
<p className="font-sora text-paper-fg/90 text-sm sm:text-base mt-1">
              Tailored company dossier, legally leaked question bank, webcam mock drill with Naisha, and instant roast receipt.
            </p>
</div>
</div>
{/* A-Tier Row: A friend who has time */}
<div className="flex flex-col sm:flex-row items-stretch bg-paper/5 border-2 border-white-edge/10 rounded-2xl overflow-hidden hover:bg-paper/10 transition">
<div className="bg-goldAccent text-ink-fg font-anton text-4xl sm:text-5xl px-8 py-6 flex items-center justify-center min-w-[120px] border-b sm:border-b-0 sm:border-r-4 border-ink-edge">
            A
          </div>
<div className="p-6 flex-1 flex flex-col justify-center">
<h3 className="font-anton text-2xl uppercase text-paper-fg tracking-wide">A friend who actually has time</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-1">
              Great morale boost, supportive vibes, but doesn't know product metrics and cancels 10 minutes before the call.
            </p>
</div>
</div>
{/* C-Tier Row: YouTube at 2 a.m. */}
<div className="flex flex-col sm:flex-row items-stretch bg-paper/5 border-2 border-white-edge/10 rounded-2xl overflow-hidden hover:bg-paper/10 transition">
<div className="bg-skyAccent text-ink-fg font-anton text-4xl sm:text-5xl px-8 py-6 flex items-center justify-center min-w-[120px] border-b sm:border-b-0 sm:border-r-4 border-ink-edge">
            C
          </div>
<div className="p-6 flex-1 flex flex-col justify-center">
<h3 className="font-anton text-2xl uppercase text-paper-fg tracking-wide">YouTube at 2 a.m.</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-1">
              "Top 10 killer answers that will shock the interviewer". You wake up with 4 tabs open and remember exactly none of them.
            </p>
</div>
</div>
{/* F-Tier Row: Winging it */}
<div className="flex flex-col sm:flex-row items-stretch bg-paper/5 border-2 border-pinkAccent/50 rounded-2xl overflow-hidden hover:bg-paper/10 transition">
<div className="bg-pink-deep text-white-fg font-anton text-4xl sm:text-5xl px-8 py-6 flex items-center justify-center min-w-[120px] border-b sm:border-b-0 sm:border-r-4 border-ink-edge">
            F
          </div>
<div className="p-6 flex-1 flex flex-col justify-center">
<div className="flex items-center gap-3">
<h3 className="font-anton text-2xl uppercase text-pinkAccent-fg tracking-wide">"I'll just wing it"</h3>
<span className="text-xs bg-pinkAccent/20 text-pink-bright-fg px-3 py-1 rounded font-bold uppercase">Disaster</span>
</div>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-1">
              "Sir, could you repeat the question? Also, what does your company actually do?"
            </p>
</div>
</div>
</div>
</section>
{/* END: TierList */}
{/* BEGIN: PricingTickets */}
<section className="py-24 lg:py-28 px-page max-w-content mx-auto" data-purpose="box-office-passes" id="pricing">
{/* Section Header */}
<div className="text-center max-w-3xl mx-auto mb-16">
<div className="inline-block px-4 py-1 rounded-full bg-goldAccent text-ink-fg font-anton text-xs tracking-caps uppercase mb-3">
          NO SUBSCRIPTIONS • ONE-TIME PASS
        </div>
<h2 className="font-anton uppercase text-h1 text-white-fg tracking-wide">
          BOX OFFICE: GET YOUR PASS
        </h2>
<p className="font-sora text-paper-fg/70 text-base sm:text-lg mt-3">
          Pick your rehearsal pack. No dark patterns, no accidental auto-renewals.
        </p>
</div>
{/* 4 Ticket Cards Grid */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
{/* Ticket 1: Free Trailer */}
<div className="bg-paper text-ink-fg rounded-3xl p-6 border-4 border-ink-edge flex flex-col justify-between ticket-edge shadow-xl hover:-translate-y-2 transition duration-fast">
<div>
<div className="text-xs font-anton tracking-caps text-ink-fg/60 uppercase mb-1">PASS 01</div>
<h3 className="font-anton text-2xl uppercase text-ink-fg">THE TRAILER</h3>
<div className="my-6 border-y border-dashed border-ink-edge/20 py-4">
<div className="font-unbounded font-black text-4xl text-ink-fg">₹0</div>
<span className="text-xs font-sora text-ink-fg/60">Forever free preview</span>
</div>
<ul className="space-y-3 font-sora text-xs text-ink-fg/90">
<li className="flex items-center gap-2">✓ Résumé STAR alignment audit</li>
<li className="flex items-center gap-2">✓ 10 curated interview questions</li>
<li className="flex items-center gap-2">✓ 1 short voice drill trial</li>
<li className="flex items-center gap-2 text-ink-fg/40 line-through">Company intelligence brief</li>
<li className="flex items-center gap-2 text-ink-fg/40 line-through">Full webcam Naisha simulation</li>
</ul>
</div>
<div className="pt-8">
<Link className="w-full inline-block text-center py-3 rounded-xl border-2 border-ink-edge text-ink-fg font-anton uppercase text-sm tracking-caps hover:bg-ink hover:text-white-fg transition" href="/start">
              Get Free Pass
            </Link>
</div>
</div>
{/* Ticket 2: The Premiere (Featured) */}
<div className="bg-limeAccent text-ink-fg rounded-3xl p-8 border-4 border-ink-edge flex flex-col justify-between ticket-edge shadow-2xl relative hover:-translate-y-3 transition duration-fast lg:-translate-y-4">
{/* Most Popular Badge */}
<div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-ink text-limeAccent-fg font-anton text-xs tracking-caps uppercase px-4 py-2 rounded-full border border-limeAccent">
            ★ MOST POPULAR ★
          </div>
<div>
<div className="text-xs font-anton tracking-caps text-ink-fg/70 uppercase mb-1">PASS 02</div>
<h3 className="font-anton text-3xl uppercase text-ink-fg">THE PREMIERE</h3>
<div className="my-6 border-y border-dashed border-ink-edge/30 py-4">
<div className="font-unbounded font-black text-4xl text-ink-fg">₹999</div>
<span className="text-xs font-sora text-ink-fg/80 font-semibold">Single job pass • 30 days access</span>
</div>
<ul className="space-y-3 font-sora text-xs font-semibold text-ink-fg">
<li className="flex items-center gap-2">✓ 1 Specific Role: 100% Tailored</li>
<li className="flex items-center gap-2">✓ Complete Résumé Overhaul (STAR)</li>
<li className="flex items-center gap-2">✓ 8-Page Confidential Company Dossier</li>
<li className="flex items-center gap-2">✓ 2 Full Mock Rounds with Naisha</li>
<li className="flex items-center gap-2">✓ Box Office Roast Receipt &amp; Verdict</li>
</ul>
</div>
<div className="pt-8">
<Link className="w-full inline-block text-center py-4 rounded-xl bg-ink text-limeAccent-fg font-anton uppercase text-base tracking-caps hover:bg-white hover:text-ink-fg transition shadow-lg" href="/start">
              Book The Premiere
            </Link>
</div>
</div>
{/* Ticket 3: The Trilogy */}
<div className="bg-paper text-ink-fg rounded-3xl p-6 border-4 border-ink-edge flex flex-col justify-between ticket-edge shadow-xl hover:-translate-y-2 transition duration-fast">
<div>
<div className="text-xs font-anton tracking-caps text-ink-fg/60 uppercase mb-1">PASS 03</div>
<h3 className="font-anton text-2xl uppercase text-ink-fg">THE TRILOGY</h3>
<div className="my-6 border-y border-dashed border-ink-edge/20 py-4">
<div className="font-unbounded font-black text-4xl text-ink-fg">₹2,499</div>
<span className="text-xs font-sora text-ink-fg/60">3 Complete job packs</span>
</div>
<ul className="space-y-3 font-sora text-xs text-ink-fg/90">
<li className="flex items-center gap-2">✓ Everything in Premiere for 3 roles</li>
<li className="flex items-center gap-2">✓ 6 Full Mock Rounds with Naisha</li>
<li className="flex items-center gap-2">✓ Cross-company pitch comparator</li>
<li className="flex items-center gap-2">✓ 90 days validity</li>
<li className="flex items-center gap-2">✓ Priority question-bank refresh</li>
</ul>
</div>
<div className="pt-8">
<Link className="w-full inline-block text-center py-3 rounded-xl border-2 border-ink-edge text-ink-fg font-anton uppercase text-sm tracking-caps hover:bg-ink hover:text-white-fg transition" href="/start">
              Get Trilogy Pass
            </Link>
</div>
</div>
{/* Ticket 4: The Franchise */}
<div className="bg-paper text-ink-fg rounded-3xl p-6 border-4 border-ink-edge flex flex-col justify-between ticket-edge shadow-xl hover:-translate-y-2 transition duration-fast">
<div>
<div className="text-xs font-anton tracking-caps text-ink-fg/60 uppercase mb-1">PASS 04</div>
<h3 className="font-anton text-2xl uppercase text-ink-fg">THE FRANCHISE</h3>
<div className="my-6 border-y border-dashed border-ink-edge/20 py-4">
<div className="font-unbounded font-black text-4xl text-ink-fg">₹3,999</div>
<span className="text-xs font-sora text-ink-fg/60">Placement season pass (6 jobs)</span>
</div>
<ul className="space-y-3 font-sora text-xs text-ink-fg/90">
<li className="flex items-center gap-2">✓ 6 Full Company Dossiers</li>
<li className="flex items-center gap-2">✓ 12 Live Naisha Simulation rounds</li>
<li className="flex items-center gap-2">✓ Full placement season coverage</li>
<li className="flex items-center gap-2">✓ Unlimited resume variations</li>
<li className="flex items-center gap-2">✓ 180 days uninterrupted access</li>
</ul>
</div>
<div className="pt-8">
<Link className="w-full inline-block text-center py-3 rounded-xl border-2 border-ink-edge text-ink-fg font-anton uppercase text-sm tracking-caps hover:bg-ink hover:text-white-fg transition" href="/start">
              Get Franchise Pass
            </Link>
</div>
</div>
</div>
{/* Bottom Assurance Note */}
<div className="text-center mt-12">
<p className="font-sora text-paper-fg/70 text-sm">
          💳 One-time payment. <strong className="text-paper-fg">No subscription.</strong> No "forgot to cancel" trauma.
        </p>
</div>
</section>
{/* END: PricingTickets */}
{/* BEGIN: FAQAccordion */}
<section className="py-24 lg:py-28 px-6 lg:px-12 max-w-[1000px] mx-auto" data-purpose="faq-section" id="faq">
{/* FAQ Header */}
<div className="text-center mb-16">
<span className="text-limeAccent-fg font-anton tracking-caps text-sm uppercase">CURIOSITIES &amp; SKEPTICISM</span>
<h2 className="font-anton uppercase text-h1 text-white-fg tracking-wide mt-1">
          FREQUENTLY ASKED QUESTIONS
        </h2>
</div>
{/* FAQ Card List */}
<div className="space-y-4">
{/* Question 1 */}
<div className="bg-paper/5 border border-paper-edge/10 rounded-2xl p-6 transition hover:border-limeAccent/50">
<h3 className="font-sora font-bold text-white-fg text-lg flex items-center justify-between">
<span>Is this a cheating tool?</span>
<span className="text-limeAccent-fg font-anton text-xl">✦</span>
</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-2 leading-relaxed">
            No. Nothing runs on your computer during your actual interview. No suspicious teleprompters, no fake real-time audio earbud whispers. We prep you so thoroughly before you step into the room that you simply don’t need crutches.
          </p>
</div>
{/* Question 2 */}
<div className="bg-paper/5 border border-paper-edge/10 rounded-2xl p-6 transition hover:border-limeAccent/50">
<h3 className="font-sora font-bold text-white-fg text-lg flex items-center justify-between">
<span>Will you add fake stuff to my résumé?</span>
<span className="text-pinkAccent-fg font-anton text-xl">✦</span>
</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-2 leading-relaxed">
            Never. Adding fake projects is the fastest way to get blacklisted during reference checks. We extract the strongest genuine truth already present in your background and articulate it in the metric-driven vocabulary hiring managers look for.
          </p>
</div>
{/* Question 3 */}
<div className="bg-paper/5 border border-paper-edge/10 rounded-2xl p-6 transition hover:border-limeAccent/50">
<h3 className="font-sora font-bold text-white-fg text-lg flex items-center justify-between">
<span>Where do the leaked interview questions come from?</span>
<span className="text-goldAccent-fg font-anton text-xl">✦</span>
</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-2 leading-relaxed">
            We synthesise verified recent candidate debriefs, public glassdoor patterns, interview logs from our network, and reverse-engineer the team's engineering blogs and current quarter product roadmaps.
          </p>
</div>
{/* Question 4 */}
<div className="bg-paper/5 border border-paper-edge/10 rounded-2xl p-6 transition hover:border-limeAccent/50">
<h3 className="font-sora font-bold text-white-fg text-lg flex items-center justify-between">
<span>Which roles and industries do you support?</span>
<span className="text-skyAccent-fg font-anton text-xl">✦</span>
</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-2 leading-relaxed">
            Product Managers, Software Engineers, Data Analysts, Founders Office / Growth roles, Management Consultants, and B2B Sales. If an interview involves thinking on your feet, Offerazi has the dossier.
          </p>
</div>
{/* Question 5 */}
<div className="bg-paper/5 border border-paper-edge/10 rounded-2xl p-6 transition hover:border-limeAccent/50">
<h3 className="font-sora font-bold text-white-fg text-lg flex items-center justify-between">
<span>What happens to my uploaded CV and private data?</span>
<span className="text-limeAccent-fg font-anton text-xl">✦</span>
</h3>
<p className="font-sora text-paper-fg/70 text-sm sm:text-base mt-2 leading-relaxed">
            Your CV is encrypted, private, and strictly processed for your rehearsal sessions. It is never sold, published, or fed into public training corpuses. Your career data remains yours.
          </p>
</div>
</div>
</section>
{/* END: FAQAccordion */}
{/* BEGIN: FinalCTA */}
<section className="bg-limeAccent text-ink-fg py-24 px-6 sm:px-12 relative overflow-hidden" data-purpose="final-call-to-action">
<div className="max-w-content mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
{/* Big Filmi Hook Text */}
<div className="text-left max-w-2xl">
<div className="font-anton text-xs uppercase tracking-caps text-ink-fg/70 mb-2">
            ★ FINAL TAKE • NO RETAKES ON PREMIERE NIGHT ★
          </div>
<h2 className="font-anton uppercase text-h1 leading-[0.95] text-ink-fg">
            THE CAMERAS ARE ALREADY ROLLING.
          </h2>
<p className="font-sora text-ink-fg/80 text-lg sm:text-xl font-medium mt-4">
            Your next interview has paparazzi. Stop improvising. Walk in ready.
          </p>
</div>
{/* Upload CTA Button */}
<div className="flex-shrink-0">
<Link className="inline-flex items-center justify-center px-12 py-6 rounded-2xl bg-ink text-limeAccent-fg font-anton text-2xl tracking-wide uppercase hover:bg-white hover:text-ink-fg hover:scale-105 active:scale-95 transition-all shadow-[0_15px_30px_rgba(15,18,16,0.35)]" href="/start">
            Upload your CV — it's free
          </Link>
</div>
</div>
</section>
{/* END: FinalCTA */}
</main>
{/* BEGIN: BollywoodCreditsFooter */}
<footer className="bg-ink text-paper-fg/60 pt-24 pb-12 border-t border-paper-edge/10" data-purpose="filmi-credits-footer">
<div className="max-w-content mx-auto px-page">
{/* Rolling Movie End Credits Aesthetic */}
<div className="text-center border-b border-paper-edge/10 pb-12 mb-12">
<h3 className="font-anton tracking-wide text-lg sm:text-xl text-paper-fg uppercase mb-4">
          — CAST &amp; CREW —
        </h3>
<div className="font-sora text-xs sm:text-sm text-paper-fg/70 space-y-2 max-w-xl mx-auto leading-relaxed">
<p><span className="text-white-fg font-semibold">Starring:</span> You (In your best form)</p>
<p><span className="text-white-fg font-semibold">Interviewer:</span> Naisha</p>
<p><span className="text-white-fg font-semibold">Produced by:</span> Offerazi Productions</p>
<p className="text-paper-fg/50 italic pt-2">No candidates were harmed in the making of this rehearsal.</p>
</div>
</div>
{/* Navigation & Legal Links */}
<div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-xs font-sora">
{/* Left: Wordmark & Copyright */}
<div className="flex items-center gap-3">
<span className="font-anton text-xl tracking-wide text-paper-fg uppercase">OFFERAZI</span>
<span>© 2025 Offerazi Inc. All rights reserved.</span>
</div>
{/* Right: Legal Links */}
<div className="flex items-center space-x-6">
<Link className="hover:text-limeAccent-fg transition" href="/privacy">Privacy Policy</Link>
<Link className="hover:text-limeAccent-fg transition" href="/terms">Terms of Service</Link>
<Link className="hover:text-limeAccent-fg transition" href="/terms">Refunds</Link>
<Link className="hover:text-limeAccent-fg transition" href="/privacy">Contact Box Office</Link>
</div>
</div>
</div>
</footer>
{/* END: BollywoodCreditsFooter */}



    </div>
  );
}
