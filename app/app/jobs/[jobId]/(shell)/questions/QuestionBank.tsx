"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { getHint, getModelAnswer, submitAnswer } from "@/app/actions/questions";
import { useToast } from "@/components/ui/Toast";
import { MIN_WORDS, MODEL_UNLOCK, PRACTISE_GOAL, SOURCE_LABEL, WEAK_BELOW, type BankQuestion, type Category, type Feedback } from "@/lib/question-meta";

type Filter = "all" | Category | "todo";
type Review = { feedback: Feedback; answer: string };

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "role", label: "Role" },
  { key: "resume", label: "Resume" },
  { key: "behavioural", label: "Behavioural" },
  { key: "company", label: "Company" },
  { key: "todo", label: "Not practised" },
];

function matches(q: BankQuestion, f: Filter) {
  if (f === "all") return true;
  if (f === "todo") return !q.practised;
  return q.category === f;
}

/* Stitch 09 tag colours and tilts. */
const SOURCE_TONE: Record<Category, string> = { role: "bg-gold", resume: "bg-violet", behavioural: "bg-sky", company: "bg-gold" };
const TILTS = ["group-hover:rotate-[-1deg]", "group-hover:rotate-[-2deg]", "group-hover:rotate-[2deg]"];
const STATUS = {
  weak: { dot: "bg-pink", label: "text-pink-fg", text: "Weak spot", result: "text-pink-fg font-bold" },
  unanswered: { dot: "bg-outline", label: "text-outline group-hover:text-on-surface transition-colors", text: "Unanswered", result: "text-outline" },
  practised: { dot: "bg-lime", label: "text-lime-fg", text: "Practised", result: "text-lime-fg font-bold" },
} as const;

const statusOf = (q: BankQuestion) => (q.weak ? "weak" : q.practised ? "practised" : "unanswered");
const attemptsText = (n: number) => (n === 0 ? "Not tried yet" : `${n} attempt${n === 1 ? "" : "s"}`);
const scoreText = (n: number | null) => (n === null ? "–" : `${n}/10`);

function words(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

export function QuestionBank({
  jobId,
  company,
  questions: initialQuestions,
  reviews: initialReviews,
  initial,
}: {
  jobId: string;
  company: string;
  questions: BankQuestion[];
  reviews: Record<string, Review>;
  initial?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [questions, setQuestions] = useState(initialQuestions);
  const [reviews, setReviews] = useState(initialReviews);
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState(initialQuestions.some((q) => q.id === initial) ? initial! : initialQuestions[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [pinned, setPinned] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<null | "feedback" | "hint" | "model">(null);
  const [note, setNote] = useState<string | null>(null);
  const [showModel, setShowModel] = useState<Record<string, boolean>>({});
  const lock = useRef(false);
  const studio = useRef<HTMLHeadingElement>(null);

  const list = useMemo(() => questions.filter((q) => matches(q, filter)), [questions, filter]);
  const current = questions.find((q) => q.id === selected) ?? questions[0];
  const count = (...cats: Category[]) => questions.filter((q) => cats.includes(q.category)).length;
  const draft = drafts[current.id] ?? "";
  const n = words(draft);
  const st = statusOf(current);
  const studioBadge =
    st === "weak" ? `Weak Spot • ${attemptsText(current.attempts)}` : st === "practised" ? `Practised • Best ${scoreText(current.best)}` : "Unanswered";
  const review = reviews[current.id];
  const unlocked = (current.best ?? 0) >= MODEL_UNLOCK;

  function pick(id: string) {
    setSelected(id);
    setNote(null);
    // On phones the studio sits below the list: bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => studio.current?.focus());
  }

  function patch(id: string, p: Partial<BankQuestion>) {
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...p } : q)));
  }

  async function feedback() {
    if (lock.current) return;
    if (n < MIN_WORDS) {
      setNote(`Write at least ${MIN_WORDS} words first. You're on ${n}.`);
      return;
    }
    lock.current = true;
    setBusy("feedback");
    setNote(null);
    const id = current.id;
    const res = await submitAnswer(id, draft);
    lock.current = false;
    setBusy(null);
    if (!res.ok) {
      setNote(res.message);
      return;
    }
    const q = questions.find((x) => x.id === id)!;
    patch(id, { practised: true, weak: res.weak, attempts: q.attempts + 1, best: Math.max(q.best ?? 0, res.feedback.overall) });
    setReviews((r) => ({ ...r, [id]: { feedback: res.feedback, answer: draft } }));
    toast(res.weak ? `${res.feedback.overall}/10. Added to your weak spots. Try it again.` : `${res.feedback.overall}/10. Nice take.`, res.weak ? "info" : "success");
    if (res.practisedCount === PRACTISE_GOAL) toast(`${PRACTISE_GOAL} questions practised. Questions step done!`, "success");
    router.refresh();
  }

  async function hint() {
    if (lock.current) return;
    lock.current = true;
    setBusy("hint");
    setNote(null);
    const id = current.id;
    const res = await getHint(id);
    lock.current = false;
    setBusy(null);
    if (!res.ok) setNote(res.message);
    else patch(id, { hint: res.hint });
  }

  async function modelAnswer() {
    if (lock.current || !unlocked) return;
    const id = current.id;
    if (current.modelAnswer) {
      setShowModel((m) => ({ ...m, [id]: !m[id] }));
      return;
    }
    lock.current = true;
    setBusy("model");
    setNote(null);
    const res = await getModelAnswer(id);
    lock.current = false;
    setBusy(null);
    if (!res.ok) setNote(res.message);
    else {
      patch(id, { modelAnswer: res.answer });
      setShowModel((m) => ({ ...m, [id]: true }));
    }
  }

  const flags = review ? [review.feedback.verdict, ...review.feedback.fixes] : [];

  return (
    <>
      {/* Filter Strip + Sourcing Telemetry Bar */}
      <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-md pt-space-md bg-surface-container-lowest p-space-md rounded-xl mb-space-xl">
        <div className="flex items-center flex-wrap gap-space-xs" id="filter-group" role="group" aria-label="Filter questions">
          {FILTERS.map((f) => {
            const on = filter === f.key;
            const c = questions.filter((q) => matches(q, f.key)).length;
            const cls = on
              ? "bg-lime text-ink-fg font-bold shadow-[2px_2px_0px_var(--c-shadow)] transition-transform active:scale-95"
              : f.key === "todo"
                ? "bg-card-dark text-pink-fg hover:bg-surface-container-high transition-colors"
                : "bg-card-dark text-on-surface hover:bg-surface-container-high transition-colors";
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.key)}
                className={`px-space-md py-space-xs rounded-full font-title-md text-title-md ${cls} ${f.key === "todo" ? "flex items-center gap-space-xs" : ""}`}
              >
                {f.key === "todo" && <span aria-hidden className={`w-1.5 h-1.5 rounded-full ${on ? "bg-ink" : "bg-pink"}`}></span>}
                {f.label} {c}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-space-md text-outline font-label-caps text-label-caps bg-ink px-space-md py-space-sm rounded-lg shadow-inner flex-wrap" data-testid="question-sources">
          <div className="flex items-center gap-space-xs">
            <span aria-hidden className="w-2 h-2 rounded-full bg-gold"></span>
            <span className="text-on-surface">{count("role", "company")} Job &amp; company</span>
          </div>
          <span aria-hidden className="text-surface-variant">•</span>
          <div className="flex items-center gap-space-xs">
            <span aria-hidden className="w-2 h-2 rounded-full bg-sky"></span>
            <span className="text-on-surface">{count("behavioural")} Behavioural</span>
          </div>
          <span aria-hidden className="text-surface-variant">•</span>
          <div className="flex items-center gap-space-xs">
            <span aria-hidden className="w-2 h-2 rounded-full bg-violet"></span>
            <span className="text-on-surface">{count("resume")} From your CV</span>
          </div>
        </div>
      </div>

      {/* Two Columns Split Layout (45% vs 55%) */}
      <div className="grid grid-cols-12 gap-space-lg items-start mb-space-xl">
        {/* LEFT COLUMN: Question List */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-space-md">
          <div className="flex flex-wrap items-center justify-between gap-x-space-sm gap-y-space-xs px-space-xs pb-space-xs">
            <div className="flex flex-wrap items-center gap-space-sm min-w-0">
              <h2 className="font-headline-md text-headline-md text-primary-fg tracking-wide">LEAKED REPERTOIRE</h2>
              <span className="bg-surface-container text-lime-fg font-label-caps text-label-caps px-space-xs py-1 rounded">SORT: LIKELIHOOD</span>
            </div>
            <div className="flex items-center gap-space-xs text-outline transition-colors">
              <span aria-hidden className="material-symbols-outlined icon-md">filter_list</span>
              <span className="font-label-caps text-label-caps uppercase">{list.length} shown</span>
            </div>
          </div>
          <ul className="flex flex-col gap-space-sm" aria-label="Questions" data-testid="question-list">
            {list.length === 0 && (
              <li className="bg-card-dark p-space-lg rounded-xl border border-dashed border-border-dark font-body-sm text-body-sm text-on-surface-variant text-center">
                Nothing here. Every question in this filter is practised.
              </li>
            )}
            {list.map((q, i) => {
              const active = q.id === current.id;
              const s = STATUS[statusOf(q)];
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => pick(q.id)}
                    className={
                      "w-full text-left group relative p-space-lg rounded-xl transition-all cursor-pointer hover:ring-2 hover:ring-lime " +
                      (active ? "bg-surface-container border border-lime shadow-[4px_4px_0_var(--c-shadow)]" : "bg-card-dark shadow-[2px_2px_0_var(--c-shadow)] hover:bg-surface-container border border-border-dark active:scale-[0.98]")
                    }
                  >
                    <span className="flex items-center justify-between mb-space-sm">
                      <span className="flex items-center gap-space-xs">
                        <span aria-hidden className={`w-2.5 h-2.5 rounded-full ${s.dot}`}></span>
                        <span className={`font-label-caps text-label-caps uppercase tracking-caps ${s.label} ${active ? "font-bold" : ""}`}>{s.text}</span>
                      </span>
                      <span className={`inline-block px-space-xs py-[2px] ${SOURCE_TONE[q.category]} text-ink-fg font-label-caps text-label-caps rounded-sm uppercase font-black transition-transform ${TILTS[i % TILTS.length]}`}>
                        {q.label ?? SOURCE_LABEL[q.category]}
                      </span>
                    </span>
                    <span
                      className={
                        "block line-clamp-2 group-hover:text-lime-fg transition-colors " +
                        (active ? "font-title-lg text-title-lg text-primary-fg leading-tight" : "font-title-md text-title-md text-on-surface")
                      }
                    >
                      {q.text}
                    </span>
                    <span className="flex items-center justify-between mt-space-md pt-space-xs text-outline font-body-sm text-body-sm">
                      {active && q.weak ? (
                        <span className="flex items-center gap-1 text-on-surface-variant font-semibold">
                          <span aria-hidden className="material-symbols-outlined text-gold-fg icon-sm">bolt</span>
                          {attemptsText(q.attempts)}
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">{attemptsText(q.attempts)}</span>
                      )}
                      <span className={s.result}>{q.attempts > 0 ? `Best ${scoreText(q.best)}` : "–"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* RIGHT COLUMN: Active Question Practice Studio */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-space-md">
          <section
            aria-labelledby="practice"
            className="bg-paper text-ink-fg p-space-lg rounded-2xl shadow-[4px_4px_0_var(--c-shadow)] border-2 border-ink-edge flex flex-col transition-all hover:-translate-y-3 hover:shadow-[10px_14px_0_var(--c-shadow)] duration-base ease-standard hover:border-lime motion-reduce:hover:translate-y-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-space-sm pb-space-sm">
              <div className="flex items-center gap-space-xs flex-wrap">
                <span className="px-space-xs py-[2px] bg-pink-deep text-primary-fg font-label-caps text-label-caps rounded-sm font-bold uppercase shadow-[1px_1px_0_var(--c-shadow)]" data-testid="studio-badge">
                  {studioBadge}
                </span>
                <span className="text-ink-fg opacity-75 font-body-sm text-body-sm">• {current.label ?? SOURCE_LABEL[current.category]}</span>
              </div>
              <button
                type="button"
                aria-pressed={!!pinned[current.id]}
                onClick={() => setPinned((p) => ({ ...p, [current.id]: !p[current.id] }))}
                className="text-ink-fg hover:text-orange-fg flex items-center gap-1 font-body-sm text-body-sm font-semibold transition-colors cursor-pointer"
              >
                <span aria-hidden className="material-symbols-outlined icon-sm">{pinned[current.id] ? "bookmark_added" : "bookmark"}</span>
                <span>{pinned[current.id] ? "Pinned" : "Pin Question"}</span>
              </button>
            </div>
            <h2 id="practice" ref={studio} tabIndex={-1} className="font-headline-md text-headline-md text-ink-fg mt-space-xs tracking-tight focus:outline-none">
              &quot;{current.text}&quot;
            </h2>
            <details open className="mt-space-md bg-ink border border-border-dark rounded-xl p-space-md shadow-sm group/drawer">
              <summary className="flex items-center justify-between cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-space-xs">
                  <span aria-hidden className="material-symbols-outlined text-orange-fg icon-md">psychology_alt</span>
                  <span className="font-title-md text-title-md text-primary-fg font-bold uppercase tracking-caps">Why they ask this (The Subtext)</span>
                </span>
                <span aria-hidden className="material-symbols-outlined text-on-surface-variant transition-transform group-open/drawer:rotate-180">expand_more</span>
              </summary>
              <div className="mt-space-sm pt-space-xs text-on-surface font-body-md text-body-md leading-relaxed">
                {current.why ?? "To see how clearly you think on your feet about this."}
              </div>
            </details>
            {current.hint && (
              <div className="mt-space-md bg-gold/20 border-2 border-ink-edge rounded-xl p-space-md flex items-start gap-space-sm" data-testid="hint">
                <span aria-hidden className="material-symbols-outlined text-orange-fg icon-md shrink-0 mt-0.5">lightbulb</span>
                <p className="font-body-md text-body-md text-ink-fg leading-relaxed">{current.hint}</p>
              </div>
            )}
            <div className="mt-space-lg flex flex-col">
              <div className="flex items-center justify-between pb-space-xs px-space-xs">
                <label htmlFor="draft" className="font-label-caps text-label-caps text-ink-fg/75 font-bold uppercase tracking-caps">
                  YOUR DRAFT • STAR METHOD RIGOR
                </label>
                <span className="font-label-caps text-label-caps text-ink-fg bg-lime px-space-xs py-[2px] rounded font-bold shadow-[1px_1px_0_var(--c-shadow)]">KEPT ON THIS SCREEN</span>
              </div>
              <div className="relative w-full rounded-xl bg-ink border-2 border-border-dark p-space-md shadow-sm focus-within:border-lime">
                <textarea
                  id="draft"
                  className="w-full bg-transparent text-primary-fg font-body-md text-body-md focus:outline-none resize-none leading-relaxed placeholder:text-outline"
                  placeholder="Type like nobody's judging. Naisha will, later."
                  rows={7}
                  maxLength={6000}
                  value={draft}
                  aria-describedby="feedback-note"
                  aria-invalid={note !== null && n < MIN_WORDS ? true : undefined}
                  onChange={(e) => {
                    setDrafts((d) => ({ ...d, [current.id]: e.target.value }));
                    if (note) setNote(null);
                  }}
                />
                <div className="flex items-center justify-between pt-space-sm border-t border-border-dark text-on-surface-variant font-body-sm text-body-sm">
                  <div className="flex items-center gap-space-xs">
                    <span aria-hidden className={`material-symbols-outlined icon-sm ${n >= 150 ? "text-lime-fg" : "text-outline"}`}>verified</span>
                    <span className="text-primary-fg font-bold" aria-live="polite">
                      {n} word{n === 1 ? "" : "s"}
                    </span>
                  </div>
                  <span className="text-on-surface-variant font-semibold">Target: 150-200 words</span>
                </div>
              </div>
              <div className="mt-space-md flex flex-wrap items-center justify-between gap-space-sm">
                <div className="flex items-center gap-space-sm flex-wrap">
                  <button
                    type="button"
                    onClick={() => void feedback()}
                    disabled={busy !== null}
                    aria-busy={busy === "feedback" || undefined}
                    aria-describedby="feedback-note"
                    className="flex items-center gap-space-xs bg-lime text-ink-fg font-title-md text-title-md px-space-lg py-space-sm rounded-full shadow-[2px_2px_0px_var(--c-shadow)] hover:bg-primary-fixed-dim transition-all active:scale-[0.98] border border-ink-edge disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span aria-hidden className={`material-symbols-outlined icon-md ${busy === "feedback" ? "animate-spin motion-reduce:animate-none" : ""}`}>
                      {busy === "feedback" ? "progress_activity" : "bolt"}
                    </span>
                    <span>{busy === "feedback" ? "Naisha is reading…" : review ? "Get feedback again" : "Get feedback"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void hint()}
                    disabled={busy !== null || !!current.hint}
                    aria-busy={busy === "hint" || undefined}
                    aria-describedby="feedback-note"
                    className="flex items-center gap-space-xs bg-ink/10 text-ink-fg font-title-md text-title-md px-space-md py-space-sm rounded-full hover:bg-ink/15 transition-colors border border-ink-edge/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span aria-hidden className={`material-symbols-outlined text-orange-fg icon-md ${busy === "hint" ? "animate-spin motion-reduce:animate-none" : ""}`}>
                      {busy === "hint" ? "progress_activity" : "lightbulb"}
                    </span>
                    <span>{current.hint ? "Hint used" : busy === "hint" ? "Thinking…" : "Hint (1 left)"}</span>
                  </button>
                </div>
                <div className="relative group">
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => void modelAnswer()}
                      disabled={busy !== null}
                      aria-busy={busy === "model" || undefined}
                      aria-expanded={!!showModel[current.id]}
                      className="flex items-center gap-space-xs bg-ink/10 text-ink-fg font-title-md text-title-md px-space-md py-space-sm rounded-full hover:bg-ink/15 transition-colors border border-ink-edge/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span aria-hidden className={`material-symbols-outlined icon-md ${busy === "model" ? "animate-spin motion-reduce:animate-none" : ""}`}>
                        {busy === "model" ? "progress_activity" : "lock_open"}
                      </span>
                      <span>{showModel[current.id] ? "Hide model answer" : "Model answer"}</span>
                    </button>
                  ) : (
                    <>
                      <button className="flex items-center gap-space-xs bg-ink/5 text-ink-fg/40 font-title-md text-title-md px-4 h-control-md rounded-full cursor-not-allowed opacity-60 border border-ink-edge/10" disabled type="button" aria-describedby="model-note">
                        <span aria-hidden className="material-symbols-outlined icon-md">lock</span>
                        <span>Model answer</span>
                      </button>
                      <div id="model-note" role="tooltip" className="absolute bottom-full right-0 mb-2 hidden group-hover:block bg-ink text-paper-fg font-body-sm text-body-sm px-space-sm py-1 rounded shadow-lg whitespace-nowrap z-30">
                        Unlocked after passing {MODEL_UNLOCK}/10
                      </div>
                    </>
                  )}
                </div>
              </div>
              <p id="feedback-note" className={`mt-space-sm font-body-sm text-xs font-semibold ${note ? "text-pink-fg" : "text-ink-fg/70"}`} role={note ? "alert" : undefined}>
                {note ?? `Write at least ${MIN_WORDS} words, then get Naisha's score. Under ${WEAK_BELOW}/10 goes on your weak-spot list. Score ${MODEL_UNLOCK}+ to unlock the model answer.`}
              </p>
              {showModel[current.id] && current.modelAnswer && (
                <div className="mt-space-md bg-ink text-primary-fg rounded-xl p-space-md border-2 border-border-dark" data-testid="model-answer">
                  <span className="block font-label-caps text-label-caps uppercase text-lime-fg font-bold tracking-caps mb-space-xs">Model answer • built from your CV</span>
                  <p className="font-body-md text-body-md leading-relaxed whitespace-pre-line">{current.modelAnswer}</p>
                </div>
              )}
            </div>
          </section>

          {/* Live AI Feedback Card ("Naisha's Roast & Review") */}
          <section
            aria-label="Naisha's review"
            aria-live="polite"
            data-testid="review-card"
            className="relative bg-paper text-ink-fg p-space-lg rounded-2xl shadow-[4px_4px_0_var(--c-shadow)] overflow-hidden hover:-translate-y-3 hover:shadow-[10px_14px_0_var(--c-shadow)] duration-base ease-standard motion-reduce:hover:translate-y-0"
          >
            <div aria-hidden className="relative mb-space-lg -mx-space-lg flex items-center pointer-events-none select-none">
              <div className="w-5 h-7 bg-background rounded-r-full shrink-0"></div>
              <div className="flex-1 mx-2 h-0 border-t-2 border-dashed border-ink-edge/40"></div>
              <div className="w-5 h-7 bg-background rounded-l-full shrink-0"></div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-space-md pb-space-lg border-b border-dashed border-ink-edge/20">
              <div className="flex items-center gap-space-md">
                <div aria-hidden className="w-12 h-12 rounded-full bg-pink-deep text-paper-fg flex items-center justify-center font-headline-md text-headline-md shadow-[2px_2px_0_var(--c-shadow)] shrink-0">N</div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <h3 className="font-headline-md text-headline-md tracking-wider leading-none">BOX OFFICE TELEMETRY</h3>
                    <span className="bg-ink text-lime-fg font-sticker-label text-sticker-label px-space-xs py-[2px] uppercase -rotate-2 rounded-sm shadow-[1px_1px_0_var(--c-shadow)]">{review ? "LATEST ROAST" : "NO ROAST YET"}</span>
                  </div>
                  <p className="font-body-md text-sm text-ink-fg/80 mt-1 font-normal">Naisha AI • Thinking like a {company} interviewer</p>
                </div>
              </div>
              <div className="text-right shrink-0 bg-ink/5 px-space-md py-space-xs rounded-xl border border-ink-edge/10">
                <span className="block font-label-caps text-label-caps uppercase text-ink-fg/60 font-bold tracking-caps">CRITIC SCORE</span>
                <div className="font-headline-md text-headline-md text-ink-fg leading-tight" data-testid="critic-score">
                  {review ? review.feedback.overall : "–"}
                  <span className="text-base text-ink-fg/60 font-semibold">/10</span>
                </div>
              </div>
            </div>

            {review ? (
              <>
                <div className="border-b border-dashed border-ink-edge/20 my-space-lg"></div>
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center justify-between flex-wrap gap-space-xs">
                    <h3 className="text-base font-bold text-ink-fg uppercase tracking-caps">Critique Feedback</h3>
                    <span className="font-body-sm text-sm font-normal text-ink-fg/70">
                      Structure {review.feedback.scores.structure} • Specifics {review.feedback.scores.specificity} • Relevance {review.feedback.scores.relevance} • Confidence {review.feedback.scores.confidence}
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-sm">
                    {flags.map((f, i) => (
                      <div key={i} className="bg-ink/5 p-space-md rounded-xl flex items-start gap-space-sm border border-ink-edge/10">
                        <span aria-hidden className={`material-symbols-outlined icon-md shrink-0 mt-0.5 ${i === 0 ? "text-pink-fg" : "text-orange-fg"}`}>{i === 0 ? "priority_high" : "warning"}</span>
                        <div className="flex flex-col gap-1">
                          <h4 className="text-base font-bold text-ink-fg leading-tight">{i === 0 ? `"${f}"` : f}</h4>
                          {i === 0 && review.feedback.strengths[0] && (
                            <span className="text-sm font-normal text-ink-fg/80 leading-relaxed">What worked: {review.feedback.strengths.join(" ")}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="my-space-lg font-body-md text-sm text-ink-fg/80 leading-relaxed">
                Naisha hasn&apos;t reviewed this one yet. Write your answer above and hit Get feedback.
              </p>
            )}

            <div className="border-b border-dashed border-ink-edge/20 my-space-lg"></div>
            <div className="flex flex-wrap items-center justify-between gap-space-md pt-space-xs">
              {current.weak ? (
                <div className="inline-flex items-center gap-space-xs px-space-md py-space-sm bg-pink-deep text-primary-fg font-sticker-label text-sticker-label uppercase rotate-[-1deg] shadow-[2px_2px_0_var(--c-shadow)] rounded-sm" data-testid="weak-sticker">
                  <span aria-hidden className="material-symbols-outlined icon-md">emergency</span>
                  <span>ADDED TO PLOT HOLES (WEAKNESS TRACKER)</span>
                </div>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-space-sm flex-wrap">
                <Link
                  href={`/app/jobs/${jobId}/interview`}
                  className="inline-flex items-center gap-2 px-4 h-control-md rounded-full border border-ink-edge bg-ink text-paper-fg text-sm font-semibold hover:bg-surface-bright hover:border-lime hover:text-lime-fg transition-all shadow-[2px_2px_0_var(--c-shadow)] active:scale-95"
                >
                  <span aria-hidden className="material-symbols-outlined icon-md text-pink-fg">mic</span>
                  <span>Re-record with Naisha Voice</span>
                  <span aria-hidden className="material-symbols-outlined icon-sm">arrow_forward</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
