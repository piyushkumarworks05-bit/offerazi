/**
 * SAMPLE CONTENT (Milestone 1 only). Shown inside the prep screens, clearly badged as a sample,
 * about a FICTIONAL company (Paisa Labs) and fictional rivals. Later milestones replace it with
 * the user's real AI results. Never presented as facts about the user's real company.
 */

import { overallScore } from "@/lib/scores";

export const SAMPLE_COMPANY = "Paisa Labs";
export const SAMPLE_ROLE = "Product Analyst";

export const sampleResume = {
  stats: [
    { label: "ATS match", before: 54, after: 81, unit: "/100", tone: "lime" as const, note: "Clears the shortlist bar" },
    { label: "Keyword coverage", before: 48, after: 86, unit: "%", tone: "sky" as const, note: "24 of 28 JD skills covered" },
    { label: "Impact", before: 4, after: 7, unit: "/10", tone: "gold" as const, note: "Numbers you gave us, sharpened" },
    { label: "Seniority fit", before: 6, after: 8, unit: "/10", tone: "violet" as const, note: "Pitched for Product Analyst" },
  ],
  missing: [
    { skill: "SQL & complex joins", level: "Must-have", why: "Mentioned 7× in the JD: segmentation, warehouse queries, schema design." },
    { skill: "A/B testing", level: "Must-have", why: "Significance, sample sizing and experiment set-up." },
    { skill: "Stakeholder alignment", level: "Nice-to-have", why: "Presenting roadmaps and trade-offs to engineering leads." },
  ],
  changes: [
    {
      id: "c1",
      kind: "Impact",
      where: "Product Analyst Intern @ Tiffin Co",
      before: "Assisted the product team with weekly reporting dashboards and tracking KPIs across multiple user segments.",
      after: "Built weekly SQL reporting dashboards tracking 12 product KPIs across 4 user segments, used in every Monday leadership review.",
      reason: "Swaps “assisted” for ownership and uses the numbers already in your CV.",
      keywords: ["SQL", "KPIs", "dashboards"],
    },
    {
      id: "c2",
      kind: "Keywords + STAR",
      where: "Growth Analyst @ Dhanda Pay",
      before: "Worked closely with design and engineering to ship checkout improvements that reduced drop-off.",
      after: "Partnered with 6 engineers and designers to redesign checkout, reducing drop-off by 3.2% across 180k monthly transactions.",
      reason: "States team size and the result you listed in your projects section.",
      keywords: ["cross-functional", "conversion", "funnel"],
    },
    {
      id: "c3",
      kind: "JD keywords",
      where: "Growth Analyst @ Dhanda Pay",
      before: "Handled user interviews and competitive benchmarking for new feature launches.",
      after: "Ran 35 user interviews and a cohort churn analysis that shaped the requirements doc for the v2 launch.",
      reason: "Adds the JD's terms “cohort analysis” and “requirements” to work you described.",
      keywords: ["cohort analysis", "user research", "PRD"],
    },
  ],
  question: {
    title: "You say you “improved retention”. By how much?",
    body: "Add the rough percentage or time period. We'll polish the wording, but we won't invent a number.",
  },
  audit: [
    ["JD keywords found", "28"],
    ["CV bullets checked", "14"],
    ["Invented claims", "0"],
  ],
};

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

export const sampleQuestions: SampleQuestion[] = [
  { id: "q1", category: "role", text: "How would you measure the success of a new credit feature for shop owners?", why: "Tests whether you pick a north-star metric and guardrails.", practised: true, weak: false },
  { id: "q2", category: "resume", text: "Walk me through the checkout redesign. What exactly did you own?", why: "Your CV says you partnered on it. They want your part, not the team's.", practised: true, weak: true },
  { id: "q3", category: "behavioural", text: "Tell me about a time your analysis was wrong. What happened next?", why: "Checks ownership and how you handle mistakes.", practised: false, weak: false },
  { id: "q4", category: "company", text: "Why Paisa Labs over a bigger payments company?", why: "Checks motivation and whether you understand their niche.", practised: false, weak: false },
  { id: "q5", category: "role", text: "Write a SQL query to find shop owners who paid suppliers 3 weeks in a row.", why: "SQL is a must-have in the JD.", practised: false, weak: false },
  { id: "q6", category: "resume", text: "Your dashboards tracked 12 KPIs. Which one would you cut, and why?", why: "Tests prioritisation using your own work.", practised: false, weak: false },
  { id: "q7", category: "behavioural", text: "Describe a time you disagreed with an engineer. How did you resolve it?", why: "Cross-functional work is central to the role.", practised: true, weak: false },
  { id: "q8", category: "company", text: "Who do you think is our biggest competitor, and why?", why: "Tests whether you researched their market.", practised: false, weak: false },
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
