import type { Metadata } from "next";
import { StitchCopy } from "@/components/stitch/StitchCopy";
import { StitchMarkDone } from "@/components/stitch/StitchMarkDone";
import { loadStep, stepTitle } from "@/lib/data";
import { stepHref } from "@/lib/steps";
import Link from "next/link";

type Props = { params: Promise<{ jobId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jobId } = await params;
  return { title: await stepTitle(jobId, "Company brief") };
}

const AMMO = [
  "Tie your Tiffin Co churn reduction (18%) to their current pain point on UPI Autopay mandate drop-offs.",
  "Mention NPCI's circular on multi-rail settlement routing — it's exactly what their VP Product spoke about on LinkedIn last week.",
  "Highlight your SQL & cohort analysis experience — Paisa Labs PMs query Snowflake directly without analyst buffer.",
].join("\n");

/* Exact port of Stitch 07-company-brief. The dossier is the Stitch sample until real research ships. */
export default async function CompanyPage({ params }: Props) {
  const { jobId } = await params;
  const ctx = await loadStep(jobId, "company");
  const company = ctx.job.company_name;
  const role = ctx.job.role_title;
  return (
    <div className="flex flex-col w-full">
{/* BREADCRUMB / STEP INDICATOR */}
<div className="flex items-center justify-between pb-space-lg">
<div className="flex items-center gap-space-sm flex-wrap">
<span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded bg-surface-container-high text-lime font-label-caps text-label-caps uppercase">
<span className="w-2 h-2 rounded-full bg-lime animate-pulse"></span>
        STEP 2 OF 5
      </span>
<span className="text-outline text-body-sm font-body-sm font-bold">•</span>
<span className="font-label-caps text-label-caps text-on-surface uppercase tracking-wider">
        COMPANY BRIEF / {company.toUpperCase()} ({role.toUpperCase()})
      </span>
<span className="text-outline text-body-sm font-body-sm font-bold">•</span>
<span className="inline-flex items-center gap-1 font-label-caps text-label-caps text-sky bg-sky/10 px-2 py-0.5 rounded">
<span aria-hidden className="material-symbols-outlined text-[13px]">science</span>
        SAMPLE DOSSIER
      </span>
</div>
<div className="hidden sm:flex items-center gap-space-xs text-outline font-label-caps text-label-caps">
<span aria-hidden className="material-symbols-outlined text-[15px]">schedule</span>
<span>EST. READ TIME: 7 MIN</span>
</div>
</div>
{/* MASTHEAD HERO CARD (FILMI POSTER SUNBURST) */}
<div className="relative w-full rounded-2xl overflow-hidden mb-space-xl p-space-lg sm:p-space-xl bg-pink shadow-[0_4px_0_0_#000000]" style={{background: "linear-gradient(90deg, rgb(255, 62, 127) 0%, rgb(224, 38, 103) 45%, rgb(155, 19, 72) 80%, rgb(91, 12, 43) 100%)"}}>
{/* Radiating Sunburst Lines Overlay */}

{/* Clapperboard Watermark Graphic */}
<div className="absolute -right-6 -bottom-8 pointer-events-none opacity-15 select-none text-ink">
<span aria-hidden className="material-symbols-outlined text-[200px] leading-none">movie</span>
</div>
<div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md">
<div className="max-w-2xl">
<div className="flex items-center gap-space-sm mb-space-xs">
<span className="inline-block bg-ink text-gold font-sticker-label text-sticker-label px-3 py-1 rounded -rotate-3 shadow-[0_2px_0_0_#000000]">
            ⚡ GOSSIP, BUT CITED
          </span>
<span className="font-label-caps text-label-caps text-ink/80 tracking-widest uppercase">
            FILM ROLL #PL-8920
          </span>
</div>
<h1 className="font-headline-lg text-headline-lg text-ink uppercase tracking-wide leading-none drop-shadow-sm mb-space-xs">
          EXCLUSIVE: PAISA LABS EXPOSED
        </h1>
<p className="font-body-lg text-body-lg text-ink/90 font-medium max-w-xl">
          Ten minutes of reading. Zero &quot;so, what does your company do?&quot; moments. Ever again.
        </p>
</div>
<div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
<div className="bg-ink/90 backdrop-blur-sm p-3 rounded-xl text-paper">
<div className="flex items-center gap-2">
<span aria-hidden className="material-symbols-outlined text-lime text-[18px]">bolt</span>
<span className="font-label-caps text-label-caps text-lime uppercase">Intel Confidence</span>
</div>
<div className="font-title-lg text-title-lg text-primary font-bold mt-0.5">94.8% Direct Switch</div>
<span className="font-body-sm text-body-sm text-on-surface-variant">Cross-matched MCA filings + 12 PM debriefs</span>
</div>
</div>
</div>
</div>
{/* MAIN TWO-COLUMN CONTENT GRID */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start mb-space-xl">
{/* LEFT COLUMN: SIX STACKED PAPER DOSSIER CARDS (approx 2/3) */}
<div className="lg:col-span-8 flex flex-col gap-space-lg">
{/* 1. THE PLOT */}
<article className="bg-paper text-ink rounded-2xl p-6 sm:p-7 relative border-2 border-ink shadow-[4px_4px_0_#000000] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] paper-grain-overlay dossier-card-tilt" style={{backgroundImage: "radial-gradient(circle at 0px 50%, rgb(17, 20, 18) 14px, transparent 15px), radial-gradient(circle at 100% 50%, rgb(17, 20, 18) 14px, transparent 15px)"}}>
  {/* Filmic Header & Ticket Details */}
  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b-2 border-dashed border-ink/20 pb-4 mb-4">
    <div>
      <div className="flex items-center gap-2 flex-wrap mb-1">
        <span className="font-headline-md text-headline-md bg-pink text-primary px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center font-bold">01</span>
        <span className="font-sticker-label text-sticker-label bg-pink text-paper px-2.5 py-0.5 rounded -rotate-2 uppercase shadow-[0_2px_0_0_#000000]">THE PLOT</span>
        <span className="font-title-md text-title-md font-bold text-ink">SCENE 01 // CORE THESIS</span>
      </div>
      <div className="font-label-caps text-[11px] text-ink/70 flex items-center gap-2 flex-wrap">
        <span>ADMISSION PASS #PL-01</span>
        <span>•</span>
        <span>GENRE: MULTI-RAIL FINTECH THRILLER</span>
        <span>•</span>
        <span>PRODUCER: PAISA LABS</span>
      </div>
    </div>
    {/* Tilted Rubber Stamp */}
    <div className="self-start sm:self-auto shrink-0">
      <div className="inline-flex items-center gap-1 border-2 border-pink text-pink font-sticker-label text-[13px] tracking-wider uppercase px-2.5 py-1 rounded rotate-[4deg] bg-pink/10 shadow-[0_1px_0_0_#FF3E7F]">
        <span aria-hidden className="material-symbols-outlined text-[16px]">verified</span>
        <span>BOX-OFFICE CERTIFIED</span>
      </div>
    </div>
  </div>

  {/* Receipt Item Lines / Points */}
  <div className="flex flex-col gap-3.5 my-2">
    {/* Line 1: Hook */}
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-label-caps text-[10px] uppercase font-bold text-ink/60">ITEM 01 // HOOK &amp; INFRASTRUCTURE</span>
        <span className="font-label-caps text-[10px] text-pink font-bold">TIER-2 COVERAGE</span>
      </div>
      <div className="flex items-start gap-2.5 font-body-md text-body-md text-ink leading-relaxed">
        <span aria-hidden className="material-symbols-outlined text-pink text-[18px] shrink-0 mt-0.5">receipt_long</span>
        <span>Multi-rail payment settlement engine powering Tier-2 merchant UPI autodebit and QR collections across Bharat.</span>
      </div>
    </div>

    {/* Line 2: Metric Box */}
    <div className="p-4 bg-ink text-paper rounded-xl shadow-[0_2px_0_0_#000000] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <span aria-hidden className="material-symbols-outlined text-lime text-[22px] shrink-0 mt-0.5">speed</span>
        <div>
          <div className="font-label-caps text-[10px] uppercase text-lime font-bold tracking-wider">ANNUALIZED RUN-RATE GMV</div>
          <div className="font-body-md text-body-md text-paper/90 mt-0.5 leading-relaxed">Direct-to-bank switch routing engine with carrier-grade reliability.</div>
        </div>
      </div>
      <div className="sm:text-right shrink-0 bg-card-dark px-3.5 py-2 rounded-lg border border-border-dark">
        <div className="font-headline-md text-headline-md text-lime leading-none">₹4,200 Cr</div>
        <div className="font-label-caps text-[10px] text-primary font-bold mt-1 tracking-wider">99.82% SWITCH UPTIME</div>
      </div>
    </div>

    {/* Line 3: The Climax / Twist */}
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-label-caps text-[10px] uppercase font-bold text-ink/60">ITEM 03 // THE PLOT TWIST</span>
        <span className="font-label-caps text-[10px] text-orange font-bold">HIGH-IMPACT SOLVE</span>
      </div>
      <div className="flex items-start gap-2.5 font-body-md text-body-md text-ink leading-relaxed">
        <span aria-hidden className="material-symbols-outlined text-orange text-[18px] shrink-0 mt-0.5">bolt</span>
        <span>Solving the notorious high-failure rate in recurring mandate authentications for regional subscription and NBFC businesses.</span>
      </div>
    </div>
  </div>

  {/* Perforated Tear Line Divider */}
  <div className="relative my-5">
    <div className="border-t-2 border-dashed border-ink/30 w-full"></div>
    <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-paper px-3 font-label-caps text-[9px] uppercase tracking-widest text-ink/60 select-none">
      ✂ TEAR ALONG DOTTED LINE ✂
    </span>
  </div>

  {/* Receipt Footer & Barcode Section */}
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
    {/* Simulated Crisp Barcode */}
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-[2px] h-7 text-ink overflow-hidden">
        <span className="w-[3px] h-full bg-ink inline-block"></span>
        <span className="w-[1px] h-full bg-ink inline-block"></span>
        <span className="w-[4px] h-full bg-ink inline-block"></span>
        <span className="w-[2px] h-full bg-ink inline-block"></span>
        <span className="w-[1px] h-full bg-ink inline-block"></span>
        <span className="w-[3px] h-full bg-ink inline-block"></span>
        <span className="w-[5px] h-full bg-ink inline-block"></span>
        <span className="w-[2px] h-full bg-ink inline-block"></span>
        <span className="w-[1px] h-full bg-ink inline-block"></span>
        <span className="w-[3px] h-full bg-ink inline-block"></span>
        <span className="w-[2px] h-full bg-ink inline-block"></span>
        <span className="w-[4px] h-full bg-ink inline-block"></span>
        <span className="w-[1px] h-full bg-ink inline-block"></span>
        <span className="w-[3px] h-full bg-ink inline-block"></span>
        <span className="w-[2px] h-full bg-ink inline-block"></span>
        <span className="w-[4px] h-full bg-ink inline-block"></span>
        <span className="w-[1px] h-full bg-ink inline-block"></span>
        <span className="w-[3px] h-full bg-ink inline-block"></span>
        <span className="w-[2px] h-full bg-ink inline-block"></span>
        <span className="w-[5px] h-full bg-ink inline-block"></span>
        <span className="w-[1px] h-full bg-ink inline-block"></span>
        <span className="w-[3px] h-full bg-ink inline-block"></span>
        <span className="w-[2px] h-full bg-ink inline-block"></span>
        <span className="w-[4px] h-full bg-ink inline-block"></span>
      </div>
      <span className="font-label-caps text-[9px] tracking-wider text-ink/60 uppercase">
        OFFR-PL-PLOT-9920 // SYNOPSIS AUDITED
      </span>
    </div>
    <div className="text-right sm:text-right">
      <span className="flex items-center gap-1 font-body-sm text-[12px] text-ink/70 hover:text-ink">
        <span aria-hidden className="material-symbols-outlined text-[14px]">link</span>
        <span>paisalabs.tech/about · Nov 2026</span>
      </span>
      <span className="font-label-caps text-[10px] text-ink/50 uppercase block mt-0.5">
        SECTION VERIFIED · ZERO CORPORATE FLUFF
      </span>
    </div>
  </div>
</article>
{/* 2. THE CAST */}
<article className="text-ink rounded-2xl p-6 sm:p-7 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] bg-primary paper-grain-overlay dossier-card-tilt-alt">
  <div className="flex items-center justify-between mb-4 border-b border-ink/10 pb-3">
    <div className="flex items-center gap-2 flex-wrap">
      <span className="font-headline-md text-headline-md bg-violet text-primary px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center">02</span>
      <span className="font-sticker-label text-sticker-label bg-violet text-paper px-2.5 py-0.5 rounded rotate-1 uppercase shadow-[0_2px_0_0_#000000]">THE CAST</span>
      <span className="font-title-md text-title-md font-bold text-ink ml-1">Founders &amp; Leadership</span>
    </div>
    <span className="font-label-caps text-label-caps text-ink/70 uppercase font-bold tracking-wider">PEDIGREE INTEL</span>
  </div>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-center gap-3">
      <div className="w-11 h-11 rounded-full bg-violet text-paper font-headline-md text-[18px] flex items-center justify-center shrink-0 shadow-[0_2px_0_0_#000000]">
        TV
      </div>
      <div className="min-w-0">
        <div className="font-body-md text-body-md font-bold text-ink leading-tight">Tanmay Vora</div>
        <div className="font-body-sm text-body-sm text-ink/80 truncate mt-0.5">Co-Founder • Ex-Rupeegate VP Engg</div>
        <span className="inline-block font-label-caps text-[9px] uppercase tracking-wider text-violet font-bold mt-1 bg-violet/10 px-1.5 py-0.5 rounded">Core Switch Arch</span>
      </div>
    </div>
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-center gap-3">
      <div className="w-11 h-11 rounded-full bg-pink text-paper font-headline-md text-[18px] flex items-center justify-center shrink-0 shadow-[0_2px_0_0_#000000]">
        RS
      </div>
      <div className="min-w-0">
        <div className="font-body-md text-body-md font-bold text-ink leading-tight">Radhika Sen</div>
        <div className="font-body-sm text-body-sm text-ink/80 truncate mt-0.5">Co-Founder • Ex-NPCI Head Mandates</div>
        <span className="inline-block font-label-caps text-[9px] uppercase tracking-wider text-pink font-bold mt-1 bg-pink/10 px-1.5 py-0.5 rounded">Regulatory &amp; UPI Rails</span>
      </div>
    </div>
  </div>
  <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 mb-4">
    <div className="flex items-start gap-2.5 font-body-md text-body-md text-ink leading-relaxed">
      <span aria-hidden className="material-symbols-outlined text-violet text-[20px] shrink-0 mt-0.5">groups</span>
      <span>Engineered by an <strong className="font-bold text-ink">85-person lean squad</strong> across Bengaluru and Pune (70% dedicated to core switch latency &amp; infrastructure).</span>
    </div>
  </div>
  {/* Unverified Notice Callout */}
  <div className="p-3 bg-orange/15 rounded-xl border border-orange/30 flex items-center gap-2.5 text-ink font-body-sm text-body-sm leading-relaxed mb-4">
    <span aria-hidden className="material-symbols-outlined text-orange text-[20px] shrink-0">warning</span>
    <span className="font-medium">⚠️ Couldn&apos;t verify exact ops headcount. We&apos;re not guessing.</span>
  </div>
  <div className="pt-2 border-t border-ink/10 flex items-center justify-between text-ink/70 font-body-sm text-body-sm">
    <span className="flex items-center gap-1 hover:text-ink cursor-pointer">
      <span aria-hidden className="material-symbols-outlined text-[14px]">link</span>
      MCA filing &amp; verified alumni graph · as of Nov 2026
    </span>
    <span className="font-label-caps text-label-caps text-ink/60 uppercase font-bold">BENGALURU / PUNE</span>
  </div>
</article>
{/* 3. BOX OFFICE */}
<article className="text-ink rounded-2xl p-6 sm:p-7 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] bg-primary paper-grain-overlay dossier-card-tilt">
  <div className="flex items-center justify-between mb-4 border-b border-ink/10 pb-3">
    <div className="flex items-center gap-2 flex-wrap">
      <span className="font-headline-md text-headline-md bg-gold text-ink px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center">03</span>
      <span className="font-sticker-label text-sticker-label bg-gold text-ink px-2.5 py-0.5 rounded -rotate-2 uppercase shadow-[0_2px_0_0_#000000]">BOX OFFICE</span>
      <span className="font-title-md text-title-md font-bold text-ink ml-1">Funding &amp; Runway Balance</span>
    </div>
    <span className="font-label-caps text-label-caps text-ink/70 uppercase font-bold tracking-wider">FINANCIAL HEALTH</span>
  </div>
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
    <div className="p-4 bg-ink text-paper rounded-xl shadow-[0_2px_0_0_#000000] flex flex-col justify-between">
      <div className="font-label-caps text-[10px] text-gold uppercase tracking-wider font-bold mb-1">TOTAL FUNDING SECURED</div>
      <div className="font-headline-md text-headline-md text-primary leading-none my-1">$34M Series B</div>
      <div className="font-body-sm text-body-sm text-paper/80 mt-1 leading-snug">Led by Matrix India &amp; Peak XV with angel backing from top fintech founders.</div>
    </div>
    <div className="p-4 bg-ink/5 rounded-xl border border-ink/10 flex flex-col justify-between">
      <div className="font-label-caps text-[10px] text-ink/60 uppercase tracking-wider font-bold mb-1">PROJECTED RUNWAY EXTENSION</div>
      <div className="flex items-center gap-2 my-1">
        <span className="font-headline-md text-headline-md bg-gold text-ink px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center">03</span>
        <span className="font-label-caps text-[10px] bg-lime text-ink px-2 py-0.5 rounded-full font-bold uppercase shadow-[0_1px_0_0_#000000]">24+ MONTHS</span>
      </div>
      <div className="font-body-sm text-body-sm text-ink/80 mt-1 leading-snug">Gross margin positive on developer API transaction fees.</div>
    </div>
  </div>
  <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 mb-4">
    <div className="flex items-start gap-2.5 font-body-md text-body-md text-ink leading-relaxed">
      <span aria-hidden className="material-symbols-outlined text-gold text-[20px] shrink-0 mt-0.5">account_balance</span>
      <span>Currently allocating fresh Series B capital toward scaling auto-retry infrastructure to capture rural NBFC recurring repayment surges.</span>
    </div>
  </div>
  <div className="pt-2 border-t border-ink/10 flex items-center justify-between text-ink/70 font-body-sm text-body-sm">
    <span className="flex items-center gap-1 hover:text-ink cursor-pointer">
      <span aria-hidden className="material-symbols-outlined text-[14px]">link</span>
      Tracxn &amp; Entrackr verified filings · as of Nov 2026
    </span>
    <span className="font-label-caps text-label-caps text-ink/60 uppercase font-bold">RUNWAY: 24+ MO</span>
  </div>
</article>
{/* 4. BREAKING NEWS */}
<article className="text-ink rounded-2xl p-6 sm:p-7 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] bg-primary paper-grain-overlay dossier-card-tilt-alt">
  <div className="flex items-center justify-between mb-4 border-b border-ink/10 pb-3">
    <div className="flex items-center gap-2 flex-wrap">
      <span className="font-headline-md text-headline-md bg-pink text-primary px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center font-bold">04</span>
      <span className="font-sticker-label text-sticker-label bg-pink text-paper px-2.5 py-0.5 rounded rotate-2 uppercase shadow-[0_2px_0_0_#000000]">BREAKING</span>
      <span className="font-title-md text-title-md font-bold text-ink ml-1">Dated News Dispatch</span>
    </div>
    <span className="font-label-caps text-label-caps text-ink/70 uppercase font-bold tracking-wider">TABLOID RADAR</span>
  </div>
  <div className="flex flex-col gap-3 mb-4">
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-3.5">
      <span className="font-label-caps text-[10px] bg-ink text-paper px-2.5 py-1 rounded shrink-0 uppercase font-bold shadow-[0_1px_0_0_#000000] mt-0.5">14 OCT 2026</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        Launched <strong className="font-bold text-ink">&apos;Sankalp Switch&apos;</strong>, zero-hop UPI 123Pay integration for feature phones and voice authentication.
      </div>
    </div>
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-3.5">
      <span className="font-label-caps text-[10px] bg-ink text-paper px-2.5 py-1 rounded shrink-0 uppercase font-bold shadow-[0_1px_0_0_#000000] mt-0.5">28 AUG 2026</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        Partnered with <strong className="font-bold text-ink">4 public sector banks</strong> for automated loan EMI recurring debits on multi-rail fallbacks.
      </div>
    </div>
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-3.5">
      <span className="font-label-caps text-[10px] bg-ink text-paper px-2.5 py-1 rounded shrink-0 uppercase font-bold shadow-[0_1px_0_0_#000000] mt-0.5">12 JUN 2026</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        Awarded <strong className="font-bold text-ink">NPCI Best Technical Switch Provider</strong> with confirmed audit uptime surpassing 99.82%.
      </div>
    </div>
  </div>
  <div className="pt-2 border-t border-ink/10 flex items-center justify-between text-ink/70 font-body-sm text-body-sm">
    <span className="flex items-center gap-1 hover:text-ink cursor-pointer">
      <span aria-hidden className="material-symbols-outlined text-[14px]">link</span>
      The Morning Context &amp; PR wire · as of Nov 2026
    </span>
    <span className="font-label-caps text-label-caps text-ink/60 uppercase font-bold">3 DISPATCHES</span>
  </div>
</article>
{/* 5. THE RIVALS */}
<article className="text-ink rounded-2xl p-6 sm:p-7 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] bg-primary paper-grain-overlay dossier-card-tilt">
  <div className="flex items-center justify-between mb-4 border-b border-ink/10 pb-3">
    <div className="flex items-center gap-2 flex-wrap">
      <span className="font-headline-md text-headline-md bg-sky text-ink px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center font-bold">05</span>
      <span className="font-sticker-label text-sticker-label bg-sky text-ink px-2.5 py-0.5 rounded -rotate-1 uppercase shadow-[0_2px_0_0_#000000]">THE RIVALS</span>
      <span className="font-title-md text-title-md font-bold text-ink ml-1">Competitors &amp; Moats</span>
    </div>
    <span className="font-label-caps text-label-caps text-ink/70 uppercase font-bold tracking-wider">MARKET MAP</span>
  </div>
  <div className="flex flex-wrap gap-2.5 mb-4">
    <span className="bg-ink text-paper font-label-caps text-label-caps px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-[0_1px_0_0_#000000]">
      <span className="w-2 h-2 rounded-full bg-pink"></span>
      Kashflow (Enterprise API)
    </span>
    <span className="bg-ink text-paper font-label-caps text-label-caps px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-[0_1px_0_0_#000000]">
      <span className="w-2 h-2 rounded-full bg-sky"></span>
      Rupeegate (Broad Platform)
    </span>
    <span className="bg-ink text-paper font-label-caps text-label-caps px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-[0_1px_0_0_#000000]">
      <span className="w-2 h-2 rounded-full bg-gold"></span>
      Pinecone Pay (Offline POS Dominance)
    </span>
  </div>
  <div className="flex flex-col gap-3 mb-4">
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-2.5">
      <span aria-hidden className="material-symbols-outlined text-sky text-[20px] shrink-0 mt-0.5">verified</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        <strong className="font-bold text-ink">Paisa Labs Edge:</strong> Sub-90ms mandate verification latency and 40% lower switch drop-off in Tier-2/3 pincodes.
      </div>
    </div>
    <div className="p-3.5 bg-orange/15 rounded-xl border border-orange/30 flex items-start gap-2.5">
      <span aria-hidden className="material-symbols-outlined text-orange text-[20px] shrink-0 mt-0.5">crisis_alert</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        <strong className="font-bold text-ink">Vulnerability:</strong> Limited international card orchestration compared to global aggregators (Stripe, Adyen).
      </div>
    </div>
  </div>
  <div className="pt-2 border-t border-ink/10 flex items-center justify-between text-ink/70 font-body-sm text-body-sm">
    <span className="flex items-center gap-1 hover:text-ink cursor-pointer">
      <span aria-hidden className="material-symbols-outlined text-[14px]">link</span>
      RBI Payment Aggregator license registry · as of Nov 2026
    </span>
    <span className="font-label-caps text-label-caps text-ink/60 uppercase font-bold">PA LICENSE READY</span>
  </div>
</article>
{/* 6. OFF-CAMERA */}
<article className="text-ink rounded-2xl p-6 sm:p-7 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] bg-primary paper-grain-overlay dossier-card-tilt-alt">
  <div className="flex items-center justify-between mb-4 border-b border-ink/10 pb-3">
    <div className="flex items-center gap-2 flex-wrap">
      <span className="font-headline-md text-headline-md bg-orange text-primary px-2.5 py-0.5 rounded shadow-[0_2px_0_0_#000000] leading-none inline-flex items-center justify-center font-bold">06</span>
      <span className="font-sticker-label text-sticker-label bg-orange text-paper px-2.5 py-0.5 rounded rotate-2 uppercase shadow-[0_2px_0_0_#000000]">OFF-CAMERA</span>
      <span className="font-title-md text-title-md font-bold text-ink ml-1">Culture &amp; Interview Vibe</span>
    </div>
    <span className="font-label-caps text-label-caps text-ink/70 uppercase font-bold tracking-wider">BEHIND THE SCENES</span>
  </div>
  <div className="flex flex-col gap-3 mb-4">
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-2.5">
      <span aria-hidden className="material-symbols-outlined text-orange text-[20px] shrink-0 mt-0.5">forum</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        Asynchronous Slack culture, PRDs are treated as courtroom evidence — every metric must have a telemetry source.
      </div>
    </div>
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-2.5">
      <span aria-hidden className="material-symbols-outlined text-orange text-[20px] shrink-0 mt-0.5">speed</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        <strong className="font-bold text-ink">Speed over consensus:</strong> PMs run bi-weekly squad sprints with direct engineering sign-off.
      </div>
    </div>
    <div className="p-3.5 bg-ink/5 rounded-xl border border-ink/10 flex items-start gap-2.5">
      <span aria-hidden className="material-symbols-outlined text-orange text-[20px] shrink-0 mt-0.5">psychology</span>
      <div className="font-body-md text-body-md text-ink leading-relaxed">
        The interviewers respect candidates who push back with real data rather than textbook frameworks.
      </div>
    </div>
  </div>
  <div className="pt-2 border-t border-ink/10 flex items-center justify-between text-ink/70 font-body-sm text-body-sm">
    <span className="flex items-center gap-1 hover:text-ink cursor-pointer">
      <span aria-hidden className="material-symbols-outlined text-[14px]">link</span>
      Glassdoor intel &amp; alumni off-record debriefs · as of Nov 2026
    </span>
    <span className="font-label-caps text-label-caps text-ink/60 uppercase font-bold">CULTURE FIT: HARD DATA</span>
  </div>
</article>
</div>
{/* RIGHT COLUMN: INTERACTIVE CHEAT SHEET CARDS (approx 1/3) */}
<div className="lg:col-span-4 flex flex-col gap-space-lg lg:sticky lg:top-[96px]">
{/* 1. GOLD CARD: SAY THIS, LOOK SMART */}
<section className="bg-gold text-ink rounded-2xl p-6 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] paper-grain-overlay dossier-card-tilt">
  <div className="flex items-center justify-between mb-2">
    <div className="flex items-center gap-2">
      <span aria-hidden className="material-symbols-outlined text-ink text-[24px]">smart_toy</span>
      <h2 className="font-headline-md text-headline-md uppercase tracking-wide leading-none text-ink">SAY THIS, LOOK SMART</h2>
    </div>
    <span className="font-sticker-label text-[11px] bg-ink text-gold px-2.5 py-1 rounded -rotate-3 font-bold uppercase shadow-[0_2px_0_0_#000000] shrink-0">GOLD AMMO</span>
  </div>
  <p className="font-body-sm text-body-sm font-bold text-ink/85 mb-4">
    3 talking points linking your CV to Paisa Labs:
  </p>
  <div className="flex flex-col gap-3">
    {/* Point 1 */}
    <div className="p-3.5 bg-paper rounded-xl border-2 border-ink shadow-[0_2px_0_0_#000000] transition-all hover:bg-primary">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-label-caps text-[10px] bg-ink text-gold px-2 py-0.5 rounded font-bold uppercase tracking-wider">POINT 01 • CHURN TO AUTOPAY</span>
        <span aria-hidden className="material-symbols-outlined text-[16px] text-ink/60">trending_down</span>
      </div>
      <p className="font-body-sm text-body-sm text-ink leading-relaxed font-medium">
        Tie your Tiffin Co churn reduction <strong className="font-bold text-ink">(18%)</strong> to their current pain point on UPI Autopay mandate drop-offs.
      </p>
    </div>
    {/* Point 2 */}
    <div className="p-3.5 bg-paper rounded-xl border-2 border-ink shadow-[0_2px_0_0_#000000] transition-all hover:bg-primary">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-label-caps text-[10px] bg-ink text-lime px-2 py-0.5 rounded font-bold uppercase tracking-wider">POINT 02 • NPCI ROUTING</span>
        <span aria-hidden className="material-symbols-outlined text-[16px] text-ink/60">hub</span>
      </div>
      <p className="font-body-sm text-body-sm text-ink leading-relaxed font-medium">
        Mention NPCI&apos;s circular on multi-rail settlement routing — it&apos;s exactly what their VP Product spoke about on LinkedIn last week.
      </p>
    </div>
    {/* Point 3 */}
    <div className="p-3.5 bg-paper rounded-xl border-2 border-ink shadow-[0_2px_0_0_#000000] transition-all hover:bg-primary">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-label-caps text-[10px] bg-ink text-sky px-2 py-0.5 rounded font-bold uppercase tracking-wider">POINT 03 • SNOWFLAKE / SQL DIRECT</span>
        <span aria-hidden className="material-symbols-outlined text-[16px] text-ink/60">database</span>
      </div>
      <p className="font-body-sm text-body-sm text-ink leading-relaxed font-medium">
        Highlight your SQL &amp; cohort analysis experience — Paisa Labs PMs query Snowflake directly without analyst buffer.
      </p>
    </div>
  </div>
  <StitchCopy className="mt-4 w-full flex items-center justify-center gap-2 bg-ink text-lime font-body-md text-body-md font-bold py-3 px-4 rounded-xl shadow-[0_3px_0_0_#000000] hover:bg-card-dark active:scale-[0.98] transition-all cursor-pointer border-2 border-ink" text={AMMO}>
    <span aria-hidden className="material-symbols-outlined text-[18px] text-lime">content_copy</span>
    <span className="text-paper">Copy Ammo</span>
  </StitchCopy>
</section>
{/* 2. VIOLET CARD: ASK THE INTERVIEWER */}
<section className="bg-violet text-primary rounded-2xl p-6 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] paper-grain-overlay dossier-card-tilt-alt">
  <div className="flex items-center justify-between mb-2">
    <div className="flex items-center gap-2">
      <span aria-hidden className="material-symbols-outlined text-lime text-[24px]">contact_support</span>
      <h2 className="font-headline-md text-headline-md uppercase tracking-wide leading-none text-paper">ASK THE INTERVIEWER</h2>
    </div>
    <span className="font-sticker-label text-[11px] bg-lime text-ink px-2.5 py-1 rounded rotate-2 font-bold uppercase shadow-[0_2px_0_0_#000000] shrink-0">5 INSIDER Qs</span>
  </div>
  <p className="font-body-sm text-body-sm text-paper/90 mb-4 font-bold">
    5 questions that make you sound like an insider:
  </p>
  <div className="flex flex-col gap-2.5">
    {/* Q1 */}
    <div className="p-3 bg-paper rounded-xl flex items-center justify-between gap-2.5 border-2 border-ink shadow-[0_2px_0_0_#000000] group transition-all hover:bg-primary">
      <span className="font-body-sm text-body-sm text-ink leading-snug flex-1 font-medium">
        1. &quot;How has NPCI&apos;s recent change in mandate execution timing affected your first-cycle debit success rates?&quot;
      </span>
      <StitchCopy className="copy-q-btn p-1.5 text-ink/70 hover:text-ink rounded-lg hover:bg-ink/10 transition-colors shrink-0 bg-ink/5 border border-ink/20 cursor-pointer" text={"How has NPCI's recent change in mandate execution timing affected your first-cycle debit success rates?"} title="Copy Question" label={"Copy question: How has NPCI's recent change in mandate execution timing affected your first-cycle debit success rates?"}>
        <span aria-hidden className="material-symbols-outlined text-[16px]">content_copy</span>
      </StitchCopy>
    </div>
    {/* Q2 */}
    <div className="p-3 bg-paper rounded-xl flex items-center justify-between gap-2.5 border-2 border-ink shadow-[0_2px_0_0_#000000] group transition-all hover:bg-primary">
      <span className="font-body-sm text-body-sm text-ink leading-snug flex-1 font-medium">
        2. &quot;Given the shift toward RuPay credit on UPI, how is the team balancing settlement speed with issuer fraud checks?&quot;
      </span>
      <StitchCopy className="copy-q-btn p-1.5 text-ink/70 hover:text-ink rounded-lg hover:bg-ink/10 transition-colors shrink-0 bg-ink/5 border border-ink/20 cursor-pointer" text={"Given the shift toward RuPay credit on UPI, how is the team balancing settlement speed with issuer fraud checks?"} title="Copy Question" label={"Copy question: Given the shift toward RuPay credit on UPI, how is the team balancing settlement speed with issuer fraud checks?"}>
        <span aria-hidden className="material-symbols-outlined text-[16px]">content_copy</span>
      </StitchCopy>
    </div>
    {/* Q3 */}
    <div className="p-3 bg-paper rounded-xl flex items-center justify-between gap-2.5 border-2 border-ink shadow-[0_2px_0_0_#000000] group transition-all hover:bg-primary">
      <span className="font-body-sm text-body-sm text-ink leading-snug flex-1 font-medium">
        3. &quot;What telemetry instrumentation is currently missing in your merchant checkout SDK?&quot;
      </span>
      <StitchCopy className="copy-q-btn p-1.5 text-ink/70 hover:text-ink rounded-lg hover:bg-ink/10 transition-colors shrink-0 bg-ink/5 border border-ink/20 cursor-pointer" text={"What telemetry instrumentation is currently missing in your merchant checkout SDK?"} title="Copy Question" label={"Copy question: What telemetry instrumentation is currently missing in your merchant checkout SDK?"}>
        <span aria-hidden className="material-symbols-outlined text-[16px]">content_copy</span>
      </StitchCopy>
    </div>
    {/* Q4 */}
    <div className="p-3 bg-paper rounded-xl flex items-center justify-between gap-2.5 border-2 border-ink shadow-[0_2px_0_0_#000000] group transition-all hover:bg-primary">
      <span className="font-body-sm text-body-sm text-ink leading-snug flex-1 font-medium">
        4. &quot;How does the product squad resolve disputes between switch latency optimizations vs. compliance audits?&quot;
      </span>
      <StitchCopy className="copy-q-btn p-1.5 text-ink/70 hover:text-ink rounded-lg hover:bg-ink/10 transition-colors shrink-0 bg-ink/5 border border-ink/20 cursor-pointer" text={"How does the product squad resolve disputes between switch latency optimizations vs. compliance audits?"} title="Copy Question" label={"Copy question: How does the product squad resolve disputes between switch latency optimizations vs. compliance audits?"}>
        <span aria-hidden className="material-symbols-outlined text-[16px]">content_copy</span>
      </StitchCopy>
    </div>
    {/* Q5 */}
    <div className="p-3 bg-paper rounded-xl flex items-center justify-between gap-2.5 border-2 border-ink shadow-[0_2px_0_0_#000000] group transition-all hover:bg-primary">
      <span className="font-body-sm text-body-sm text-ink leading-snug flex-1 font-medium">
        5. &quot;Where does this role drive the most leverage in the upcoming Q1 2027 enterprise rollout?&quot;
      </span>
      <StitchCopy className="copy-q-btn p-1.5 text-ink/70 hover:text-ink rounded-lg hover:bg-ink/10 transition-colors shrink-0 bg-ink/5 border border-ink/20 cursor-pointer" text={"Where does this role drive the most leverage in the upcoming Q1 2027 enterprise rollout?"} title="Copy Question" label={"Copy question: Where does this role drive the most leverage in the upcoming Q1 2027 enterprise rollout?"}>
        <span aria-hidden className="material-symbols-outlined text-[16px]">content_copy</span>
      </StitchCopy>
    </div>
  </div>
</section>
{/* 3. LIME ACTION CTA: QUIZ ME ON THIS INTEL */}
<section className="bg-lime text-ink rounded-2xl p-6 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] paper-grain-overlay dossier-card-tilt">
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center gap-1.5">
      <span aria-hidden className="material-symbols-outlined text-ink text-[26px]">electric_bolt</span>
      <h2 className="font-headline-md text-headline-md uppercase tracking-wide leading-none text-ink">QUIZ ME ON THIS INTEL</h2>
    </div>
    <span className="font-sticker-label text-[11px] bg-ink text-lime px-2.5 py-1 rounded -rotate-2 font-bold uppercase shadow-[0_2px_0_0_#000000] shrink-0">SPEED DRILL</span>
  </div>
  <p className="font-body-sm text-body-sm font-bold text-ink/85 mb-4 leading-relaxed text-left">
    5 rapid-fire questions to check if you remember their numbers, partners &amp; moats before interview day.
  </p>
  <button type="button" disabled aria-describedby="quiz-note" title="Arrives with your real brief in the next update" className="w-full flex items-center justify-center gap-2 bg-ink text-lime font-body-md text-body-md font-bold py-3 px-4 rounded-xl shadow-[0_3px_0_0_#000000] hover:bg-card-dark active:scale-[0.98] transition-all cursor-pointer border-2 border-ink group disabled:cursor-not-allowed disabled:opacity-60">
    <span aria-hidden className="material-symbols-outlined text-[20px] text-lime group-hover:animate-pulse">play_circle</span>
    <span className="text-primary font-bold">Take The Pop Quiz →</span>
  </button>
  <p id="quiz-note" className="mt-2 font-body-sm text-[12px] text-ink/80 font-bold">Arrives with your real brief in the next update.</p>
</section>
</div>
</div>
{/* PERSISTENT BOTTOM FOOTER BAR */}
<nav aria-label="Step navigation" className="sticky bottom-4 z-30 w-full mt-auto">
<div className="bg-card-dark/95 backdrop-blur-md rounded-2xl p-4 shadow-[0_6px_0_0_#000000] flex flex-col sm:flex-row items-center justify-between gap-space-md">
<Link className="flex items-center gap-space-xs text-on-surface hover:text-primary font-body-md text-body-md font-bold px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors" href={stepHref(jobId, "resume")}>
<span aria-hidden className="material-symbols-outlined text-[18px]">arrow_back</span>
<span>Back: Résumé</span>
</Link>
<div className="flex items-center gap-3 text-center flex-wrap justify-center">
<span aria-hidden className="w-2 h-2 rounded-full bg-lime"></span>
<span className="font-label-caps text-label-caps text-on-surface uppercase tracking-wider">
          Step 2 of 5 {ctx.progress.company === "done" ? "Complete" : "In progress"} • Sample Dossier Loaded
        </span>
<StitchMarkDone jobId={jobId} step="company" done={ctx.progress.company === "done"} label="I've read it" doneLabel="Brief read" />
</div>
<Link className="flex items-center gap-space-xs bg-lime text-ink font-body-md text-body-md font-bold px-5 py-2.5 rounded-xl shadow-[0_3px_0_0_#000000] hover:bg-lime/90 active:scale-[0.98] transition-all" href={stepHref(jobId, "questions")}>
<span>Next: Questions</span>
<span aria-hidden className="material-symbols-outlined text-[18px]">arrow_forward</span>
</Link>
</div>
</nav>
    </div>
  );
}
