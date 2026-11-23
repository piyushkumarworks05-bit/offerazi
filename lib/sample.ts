/**
 * SAMPLE CONTENT (Milestone 1 only). Shown inside the prep screens, clearly badged as a sample,
 * about a FICTIONAL company (Paisa Labs) and fictional rivals. Later milestones replace it with
 * the user's real AI results. Never presented as facts about the user's real company.
 */

import { overallScore } from "@/lib/scores";

export const SAMPLE_COMPANY = "Paisa Labs";
export const SAMPLE_ROLE = "Product Analyst";

export const sampleCompany = {
  asOf: "Sample · Nov 2026",
  sections: [
    {
      n: "01",
      title: "The Plot",
      tone: "lime" as const,
      body: "Paisa Labs builds a UPI-first expense app for small shops: daily sales tracking, supplier payments and simple credit lines, mostly in tier-2 cities.",
      source: "paisalabs.in/about",
    },
    {
      n: "02",
      title: "The Cast",
      tone: "sky" as const,
      body: "Founded by two ex-bank product leads. The analytics team reports into the Head of Growth.",
      source: "paisalabs.in/team",
    },
    {
      n: "03",
      title: "Box Office",
      tone: "gold" as const,
      body: null,
      source: null,
    },
    {
      n: "04",
      title: "Breaking",
      tone: "pink" as const,
      body: "Launched a ‘Khata Pro’ credit feature for repeat shop owners (company blog).",
      source: "paisalabs.in/blog",
    },
    {
      n: "05",
      title: "The Rivals",
      tone: "violet" as const,
      body: "Rokda Rails (payments for kiranas), Chillar Cloud (merchant analytics), Kharcha Kart (B2B ordering).",
      source: "paisalabs.in/press",
    },
    {
      n: "06",
      title: "Off-Camera",
      tone: "orange" as const,
      body: "Careers page stresses ‘ship weekly’, written docs over meetings, and time with shop owners in the field.",
      source: "paisalabs.in/careers",
    },
  ],
  talkingPoints: [
    "Your checkout funnel work maps to their push for repeat shop-owner payments.",
    "Your SQL dashboards fit their ‘written docs over meetings’ culture: lead with the dashboard, not the meeting.",
    "Your user interviews in tier-2 cities line up with their field-first research.",
  ],
  questionsToAsk: [
    "What does a great first 90 days look like for this analyst role?",
    "Which metric does the growth team care about most this quarter?",
    "How do analysts and product managers split ownership of experiments?",
    "What data stack does the team use day to day?",
    "What's the biggest open question about shop-owner behaviour right now?",
  ],
};

export type SampleQuestion = {
  id: string;
  text: string;
  category: "role" | "resume" | "behavioural" | "company";
  /** Where the question came from (the coloured tag on each card). */
  source: "reported" | "cv" | "similar" | "ai";
  sourceLabel: string;
  status: "weak" | "unanswered" | "practised";
  meta: string;
  result: string;
  why: string;
  practised: boolean;
  weak: boolean;
};

export const SOURCE_LABEL: Record<SampleQuestion["category"], string> = {
  role: "Role-specific",
  resume: "From your CV",
  behavioural: "Behavioural",
  company: "Company-specific",
};

/** The six sample questions shown in the Stitch 09 design (fictional companies only). */
export const sampleQuestions: SampleQuestion[] = [
  {
    id: "q1",
    category: "role",
    source: "reported",
    sourceLabel: "REPORTED • MAR 2026",
    status: "weak",
    text: "How would you measure the success of UPI Autopay?",
    meta: "High stakes question",
    result: "1 Attempt (Score: 4.3/10)",
    why: "They want to see if you distinguish between adoption (mandate creation) vs retention (successful recurring debit velocity). Amateurs obsess over GMV; senior PMs account for bank-side server drop-offs vs intentional user cancellations. Mention NPCI API latency.",
    practised: false,
    weak: true,
  },
  {
    id: "q2",
    category: "resume",
    source: "cv",
    sourceLabel: "FROM YOUR CV",
    status: "unanswered",
    text: "Your CV says you cut churn by 18%. How did you isolate causality vs seasonality?",
    meta: "Paisa Labs Growth • Metrics",
    result: "Est. 3 mins",
    why: "A big number on a CV invites a follow-up. They want proof you know the difference between a real effect and a seasonal bump.",
    practised: false,
    weak: false,
  },
  {
    id: "q3",
    category: "behavioural",
    source: "similar",
    sourceLabel: "SIMILAR CO.",
    status: "practised",
    text: "Tell me about a time you strongly disagreed with your engineering lead.",
    meta: "Behavioural • Conflict",
    result: "Passed (Score: 8.8/10)",
    why: "Checks how you handle conflict with the people who build the product, and whether you can disagree and still ship.",
    practised: true,
    weak: false,
  },
  {
    id: "q4",
    category: "company",
    source: "reported",
    sourceLabel: "REPORTED • FEB 2026",
    status: "unanswered",
    text: "Design a smart re-try notification cadence for failed recurring mandates on Paisa Labs.",
    meta: "System Design • Product",
    result: "Est. 5 mins",
    why: "Tests whether you can balance recovery rate against user annoyance, and whether you think about bank-side failures separately from user ones.",
    practised: false,
    weak: false,
  },
  {
    id: "q5",
    category: "resume",
    source: "cv",
    sourceLabel: "FROM YOUR CV",
    status: "practised",
    text: "Why transition from Tiffin Co's APM track to Paisa Labs Fintech Growth?",
    meta: "Career Narrative",
    result: "Passed (Score: 7.9/10)",
    why: "They want a story that connects your past work to this role, not a list of reasons you want to leave.",
    practised: true,
    weak: false,
  },
  {
    id: "q6",
    category: "role",
    source: "similar",
    sourceLabel: "SIMILAR CO.",
    status: "weak",
    text: "Estimate the daily volume of P2M transactions in Tier-2 Indian cities for 2026.",
    meta: "Guesstimate • Market Sizing",
    result: "Needs Revision (5.1/10)",
    why: "Guesstimates test structure, not the final number. Say your assumptions out loud and sanity-check the answer.",
    practised: false,
    weak: true,
  },
];

const sampleDims = [
  { name: "Content", score: 7, quote: "“We cut drop-off by 3.2% in six weeks.”", at: "04:12" },
  { name: "Structure", score: 6, quote: "“So basically… there were many things, like, happening.”", at: "06:40" },
  { name: "Clarity", score: 7, quote: "“The metric I'd watch first is repeat payments per shop.”", at: "09:05" },
  { name: "Delivery", score: 6, quote: "“Umm, actually, let me… basically restart.”", at: "11:30" },
  { name: "Confidence", score: 7, quote: "“I owned the SQL side end to end.”", at: "13:02" },
  { name: "Résumé ownership", score: 5, quote: "“I think the team did most of the analysis?”", at: "07:48" },
  { name: "Company knowledge", score: 6, quote: "“They're in payments for shops, I believe.”", at: "15:20" },
];

export const sampleScorecard = {
  dimensions: sampleDims,
  overall: overallScore(sampleDims.map((d) => d.score)),
  archetype: "The Delivery Guy: strong numbers, shaky ownership",
  delivery: [
    { label: "Pace", value: "148 wpm", note: "Target 120–150" },
    { label: "Filler words", value: "14", note: "“basically” × 6, “like” × 5" },
    { label: "Long pauses", value: "3", note: "Over 4 seconds" },
    { label: "Avg answer", value: "112 s", note: "Target ~90 s" },
  ],
  inconsistency: { said: "You said the checkout team had 4 people.", cv: "Your CV says you partnered with 6 engineers and designers." },
  fixes: [
    "Open every project answer with what YOU owned, in one sentence.",
    "Cut “basically” and “like”: pause for a beat instead.",
    "Name one Paisa Labs competitor and how they differ.",
  ],
  directorsCut: {
    question: "Walk me through the checkout redesign.",
    original: "So basically the team was working on checkout and I was helping with, like, the data side and we made it better.",
    better: "I owned the funnel analysis for the checkout redesign. I found the drop-off at the OTP step, we tested a fix with 6 engineers and designers, and drop-off fell 3.2% across 180k monthly transactions.",
  },
};
