/**
 * STEP 2 plan: "after" mockups for Overview, Questions and Scorecard.
 * Static pictures built with the proposed system; nothing here is wired to data.
 * Each one is drawn at a real 1440×900 and scaled down, so sizes are honest.
 */
import type { ReactNode } from "react";

const W = 1440;
const H = 900;

/** Scales a 1440×900 drawing to fit `width` px. */
export function Frame({ width, children, label }: { width: number; children: ReactNode; label: string }) {
  const s = width / W;
  return (
    <div
      role="img"
      aria-label={label}
      className="relative overflow-hidden rounded-card border border-line"
      style={{ width, height: H * s }}
    >
      <div style={{ width: W, height: H, transform: `scale(${s})`, transformOrigin: "top left" }}>{children}</div>
      {/* The 800px line: everything important sits above it (1280×800 check). */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 border-t border-dashed border-gold"
        style={{ top: 800 * s }}
      >
        <span className="absolute right-2 -top-5 text-caption text-gold">800px fold</span>
      </div>
    </div>
  );
}

/* ---------- shared pieces of the proposed app shell ---------- */

const STEPS = [
  { n: 0, label: "Overview", icon: "home" },
  { n: 1, label: "Resume", icon: "description" },
  { n: 2, label: "Company", icon: "apartment" },
  { n: 3, label: "Questions", icon: "forum" },
  { n: 4, label: "Mock interview", icon: "mic" },
  { n: 5, label: "Scorecard", icon: "insights" },
];

function Mark({ size = 28 }: { size?: number }) {
  // Logo option A mark: a lime aperture dot inside an "O".
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="5" />
      <circle cx="16" cy="16" r="4.5" fill="var(--c-lime)" />
    </svg>
  );
}

export function Wordmark({ size = 22 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-fg-strong">
      <Mark size={size + 6} />
      <span className="font-unbounded font-bold tracking-tight" style={{ fontSize: size }}>
        offerazi
      </span>
    </span>
  );
}

function Sidebar({ active, done = [] }: { active: number; done?: number[] }) {
  return (
    <aside
      className="absolute flex flex-col rounded-[20px] border p-4"
      style={{
        left: 12,
        top: 12,
        bottom: 12,
        width: 248,
        background: "rgba(255,255,255,0.06)",
        borderColor: "rgba(255,255,255,0.10)",
        backdropFilter: "blur(24px) saturate(160%)",
        WebkitBackdropFilter: "blur(24px) saturate(160%)",
      }}
    >
      <div className="px-2 py-1">
        <Wordmark size={20} />
      </div>
      <div className="mt-6 rounded-[12px] px-3 py-2" style={{ background: "rgba(255,255,255,0.06)" }}>
        <p className="text-caption text-muted">Preparing for</p>
        <p className="text-body font-semibold text-fg-strong">Product Analyst · Paisa Labs</p>
      </div>
      <nav className="mt-6 flex flex-col gap-1">
        {STEPS.map((s) => {
          const isActive = s.n === active;
          const isDone = done.includes(s.n);
          return (
            <div
              key={s.n}
              className={`flex h-10 items-center gap-3 rounded-[10px] px-3 text-body ${isActive ? "font-semibold text-fg-strong" : "text-fg"}`}
              style={isActive ? { background: "rgba(255,255,255,0.12)" } : undefined}
            >
              {s.n === 0 ? (
                <span className="material-symbols-outlined icon-md" aria-hidden>{s.icon}</span>
              ) : isDone ? (
                <span className="grid size-5 place-items-center rounded-full bg-lime text-[12px] font-bold text-on-accent">✓</span>
              ) : (
                <span className="grid size-5 place-items-center rounded-full border border-muted text-[11px] font-semibold text-muted">{s.n}</span>
              )}
              {s.label}
            </div>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-1 text-body text-fg">
        <div className="flex h-10 items-center gap-3 px-3"><span className="material-symbols-outlined icon-md" aria-hidden>settings</span>Settings</div>
        <div className="flex h-12 items-center gap-3 px-3">
          <span className="grid size-7 place-items-center rounded-full bg-violet text-caption font-bold text-on-accent">A</span>
          Asha Verma
        </div>
      </div>
    </aside>
  );
}

function TopBar({ title }: { title: string }) {
  return (
    <header className="absolute flex h-14 items-center justify-between border-b border-line bg-surface px-8" style={{ left: 272, right: 0, top: 0 }}>
      <p className="text-body text-muted">
        Product Analyst · Paisa Labs <span className="px-2">/</span>
        <span className="font-semibold text-fg-strong">{title}</span>
      </p>
      <span className="text-caption text-muted">Interview not scheduled</span>
    </header>
  );
}

function Shell({ title, active, done, children }: { title: string; active: number; done?: number[]; children: ReactNode }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-bg font-sora">
      {/* Soft colour behind the glass sidebar so the frost reads. */}
      <div aria-hidden className="absolute -left-24 top-24 size-[420px] rounded-full opacity-40 blur-3xl" style={{ background: "var(--c-lime-deep)" }} />
      <div aria-hidden className="absolute -left-10 bottom-0 size-[360px] rounded-full opacity-40 blur-3xl" style={{ background: "var(--c-violet-deep)" }} />
      <Sidebar active={active} done={done} />
      <TopBar title={title} />
      <main className="absolute overflow-hidden px-8 pt-8" style={{ left: 272, right: 0, top: 56, bottom: 0 }}>
        {children}
      </main>
    </div>
  );
}

function Primary({ children, size = "md" }: { children: ReactNode; size?: "md" | "lg" }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-full bg-lime font-semibold text-on-accent ${size === "lg" ? "h-[52px] px-7 text-body-l" : "h-11 px-5 text-body"}`}>
      {children}
    </span>
  );
}

function Secondary({ children }: { children: ReactNode }) {
  return <span className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-card-2 px-5 text-body font-semibold text-fg-strong">{children}</span>;
}

function Header({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div>
      <p className="text-caption font-semibold text-lime-fg">{eyebrow}</p>
      <h1 className="mt-1 font-anton text-[40px] uppercase leading-[44px] text-fg-strong">{title}</h1>
      <p className="mt-2 text-body-l text-muted">{sub}</p>
    </div>
  );
}

/* ---------- Overview: one "Next up" card + a quiet checklist ---------- */

export function OverviewAfter() {
  const rows = [
    { n: 1, t: "Resume", d: "3 suggested changes for this job", s: "Not started" },
    { n: 2, t: "Company", d: "Brief ready · 6 min read", s: "Not started" },
    { n: 3, t: "Questions", d: "40 likely questions", s: "Not started" },
    { n: 4, t: "Mock interview", d: "Round 1 role · Round 2 HR", s: "Not started" },
    { n: 5, t: "Scorecard", d: "Unlocks after your first mock round", s: "Locked" },
  ];
  return (
    <Shell title="Overview" active={0}>
      <Header eyebrow="Overview" title="Asha, let's get you camera-ready." sub="Five steps. Most people finish in about an hour." />
      <div className="mt-8 grid grid-cols-[1fr_320px] gap-6">
        <section className="relative overflow-hidden rounded-[20px] border-2 border-lime bg-card p-8">
          <p className="text-caption font-semibold text-muted">Next up · Step 1 of 5</p>
          <h2 className="mt-2 text-[24px] font-bold leading-8 text-fg-strong">Tailor your resume for this job</h2>
          <p className="mt-2 max-w-[460px] text-body-l text-fg">We matched your CV to the job post and found 3 changes worth making. About 10 minutes.</p>
          <div className="mt-6"><Primary size="lg">Start step 1: Resume</Primary></div>
          {/* The one theatrical moment: a clapperboard, kept clear of the text. */}
          <div aria-hidden className="absolute right-8 top-8 h-[150px] w-[190px] -rotate-6">
            <div className="h-9 rounded-t-[8px]" style={{ background: "repeating-linear-gradient(135deg,#0f1210 0 18px,#f6efe2 18px 36px)" }} />
            <div className="flex h-[114px] flex-col justify-center rounded-b-[8px] bg-paper px-4 text-on-paper">
              <p className="font-anton text-[22px] uppercase leading-6">Scene 1</p>
              <p className="text-caption">Take 1 · Resume</p>
            </div>
          </div>
        </section>
        <section className="rounded-[20px] border border-line bg-card p-6">
          <p className="text-caption font-semibold text-muted">Readiness</p>
          <p className="mt-2 font-unbounded text-[48px] font-bold leading-[52px] text-fg-strong">0%</p>
          <div className="mt-3 h-2 rounded-full bg-card-3"><div className="h-2 w-0 rounded-full bg-lime" /></div>
          <p className="mt-4 text-body text-muted">Mock interview: no round scored yet.</p>
        </section>
      </div>
      <section className="mt-6 rounded-[20px] border border-line bg-card">
        {rows.map((r, i) => (
          <div key={r.n} className={`flex h-14 items-center gap-4 px-6 ${i ? "border-t border-line" : ""}`}>
            <span className="grid size-6 place-items-center rounded-full border border-muted text-caption font-semibold text-muted">{r.n}</span>
            <span className="w-40 text-body font-semibold text-fg-strong">{r.t}</span>
            <span className="flex-1 text-body text-muted">{r.d}</span>
            <span className="text-caption text-muted">{r.s}</span>
            <span className="material-symbols-outlined icon-md text-muted" aria-hidden>chevron_right</span>
          </div>
        ))}
      </section>
    </Shell>
  );
}

/* ---------- Questions: Mail-style list + reading pane ---------- */

export function QuestionsAfter() {
  const qs = [
    { q: "Tell me about a time you used data to change a decision.", c: "Behavioural", p: true },
    { q: "How would you measure the success of a new UPI feature?", c: "Role", p: false },
    { q: "Why Paisa Labs, and why now?", c: "Company", p: true },
    { q: "Walk me through a dashboard you built end to end.", c: "Role", p: false },
    { q: "Describe a time you disagreed with your manager.", c: "Behavioural", p: false },
    { q: "Our activation dropped 8% last week. Where do you start?", c: "Role", p: false },
    { q: "What would you do in your first 30 days?", c: "HR", p: false },
  ];
  return (
    <Shell title="Questions" active={3} done={[1, 2]}>
      <Header eyebrow="Step 3 of 5 · Questions" title="Know your lines." sub="40 likely questions · 6 practised" />
      <div className="mt-6 grid h-[640px] grid-cols-[400px_1fr] overflow-hidden rounded-[20px] border border-line bg-card">
        <div className="flex flex-col border-r border-line">
          <div className="p-4">
            <div className="flex h-10 items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-body text-muted">
              <span className="material-symbols-outlined icon-sm" aria-hidden>search</span>Search questions
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["All 40", "Role 12", "Behavioural 10", "Company 8", "HR 10"].map((c, i) => (
                <span key={c} className={`inline-flex h-8 items-center whitespace-nowrap rounded-full px-3 text-caption font-semibold ${i === 0 ? "bg-fg-strong text-bg" : "border border-line text-fg"}`}>{c}</span>
              ))}
            </div>
          </div>
          {qs.map((x, i) => (
            <div key={x.q} className={`border-t border-line px-4 py-3 ${i === 0 ? "bg-card-3" : ""}`}>
              <p className="line-clamp-2 text-body font-semibold text-fg-strong">{x.q}</p>
              <p className="mt-1 flex items-center gap-2 text-caption text-muted">
                {x.c}
                {x.p && <span className="inline-flex items-center gap-1 text-lime-fg">● Practised</span>}
              </p>
            </div>
          ))}
        </div>
        <article className="flex flex-col p-8">
          <p className="text-caption font-semibold text-muted">Behavioural · asked in most analyst interviews</p>
          <h2 className="mt-2 text-[26px] font-bold leading-[34px] text-fg-strong">Tell me about a time you used data to change a decision.</h2>
          <h3 className="mt-6 text-body font-semibold text-fg-strong">Why they ask</h3>
          <p className="mt-1 max-w-[640px] text-body text-fg">They want proof you move numbers, not just report them: a real decision, your analysis, and what changed after.</p>
          <h3 className="mt-5 text-body font-semibold text-fg-strong">A strong answer</h3>
          <ul className="mt-1 grid max-w-[640px] gap-1 text-body text-fg">
            <li>Situation: one line of context.</li>
            <li>Task: the decision on the table.</li>
            <li>Action: the data you pulled and what it showed.</li>
            <li>Result: the number that moved, with a time frame.</li>
          </ul>
          <label className="mt-6 text-body font-semibold text-fg-strong">Your answer</label>
          <div className="mt-2 h-[120px] rounded-[12px] border border-line bg-surface p-3 text-body text-muted">Type or speak your answer…</div>
          <div className="mt-4 flex gap-3">
            <Primary>Get feedback</Primary>
            <Secondary>Practise out loud</Secondary>
          </div>
        </article>
      </div>
    </Shell>
  );
}

/* ---------- Scorecard: Apple Fitness-style summary ---------- */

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

export function ScorecardAfter() {
  const dims = [
    { k: "Content", v: 7.8, c: "var(--c-lime)" },
    { k: "Delivery", v: 6.9, c: "var(--c-pink)" },
    { k: "Structure", v: 7.4, c: "var(--c-sky)" },
  ];
  const fixes = [
    "Lead with the result: you buried the 40% time saving until the end.",
    "Cut filler words: 9 \"basically\" in 12 minutes.",
    "Name the tool: say SQL and Looker, not \"our system\".",
  ];
  return (
    <Shell title="Scorecard" active={5} done={[1, 2, 3, 4]}>
      <div className="flex items-end justify-between">
        <Header eyebrow="Step 5 of 5 · Scorecard" title="Round 1 wrapped. Tighten the script." sub="Role round with Naisha · 12 min · 4 Dec" />
        <div className="flex rounded-full border border-line p-1 text-body">
          <span className="rounded-full bg-card-3 px-4 py-1.5 font-semibold text-fg-strong">Round 1</span>
          <span className="px-4 py-1.5 text-muted">Round 2</span>
        </div>
      </div>
      <div className="mt-8 grid grid-cols-[1fr_360px] gap-6">
        <section className="flex items-center gap-10 rounded-[20px] border border-line bg-card p-8">
          <svg width="220" height="220" viewBox="0 0 220 220" aria-hidden>
            <Ring r={96} value={7.8} color="var(--c-lime)" />
            <Ring r={72} value={6.9} color="var(--c-pink)" />
            <Ring r={48} value={7.4} color="var(--c-sky)" />
          </svg>
          <div>
            <p className="text-caption font-semibold text-muted">Overall</p>
            <p className="font-unbounded text-[64px] font-bold leading-[68px] text-fg-strong">7.4</p>
            <div className="mt-4 grid gap-2">
              {dims.map((d) => (
                <p key={d.k} className="flex items-center gap-3 text-body-l text-fg">
                  <span className="size-3 rounded-full" style={{ background: d.c }} />
                  <span className="w-28">{d.k}</span>
                  <span className="font-semibold tabular-nums text-fg-strong">{d.v.toFixed(1)}</span>
                </p>
              ))}
            </div>
          </div>
        </section>
        <section className="grid gap-3">
          {[
            ["Speaking pace", "142 wpm", "Goal 130–160"],
            ["Filler words", "9", "Goal under 5"],
            ["Average answer", "1m 40s", "Goal 1–2 min"],
          ].map(([k, v, g]) => (
            <div key={k} className="rounded-[16px] border border-line bg-card px-5 py-4">
              <p className="text-caption text-muted">{k}</p>
              <p className="mt-1 flex items-baseline justify-between">
                <span className="font-unbounded text-[24px] font-bold text-fg-strong">{v}</span>
                <span className="text-caption text-muted">{g}</span>
              </p>
            </div>
          ))}
        </section>
      </div>
      <section className="mt-6 rounded-[20px] border border-line bg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold text-fg-strong">Top 3 fixes</h2>
          <Primary>Start Round 2: HR</Primary>
        </div>
        <ol className="mt-4 grid gap-3">
          {fixes.map((f, i) => (
            <li key={f} className="flex items-center gap-4 border-t border-line pt-3 text-body-l text-fg">
              <span className="font-unbounded text-body font-bold text-muted">{i + 1}</span>
              <span className="flex-1">{f}</span>
              <span className="text-body font-semibold text-sky">Drill this</span>
            </li>
          ))}
        </ol>
      </section>
    </Shell>
  );
}
