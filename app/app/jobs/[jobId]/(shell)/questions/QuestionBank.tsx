"use client";

import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { getHint, getModelAnswer, submitAnswer } from "@/app/actions/questions";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { fieldClasses } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { MIN_WORDS, MODEL_UNLOCK, PRACTISE_GOAL, SOURCE_LABEL, WEAK_BELOW, type BankQuestion, type Category, type Feedback } from "@/lib/question-meta";

type Filter = "all" | Category | "todo" | "weak";
type Review = { feedback: Feedback; answer: string };

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "weak", label: "Weak spots" },
  { key: "todo", label: "Not practised" },
  { key: "role", label: "Role" },
  { key: "resume", label: "Your CV" },
  { key: "behavioural", label: "Behavioural" },
  { key: "company", label: "Company" },
];

function matches(q: BankQuestion, f: Filter) {
  if (f === "all") return true;
  if (f === "todo") return !q.practised;
  if (f === "weak") return q.weak;
  return q.category === f;
}

const attemptsText = (n: number) => (n === 0 ? "Not tried yet" : `${n} attempt${n === 1 ? "" : "s"}`);
const scoreText = (n: number | null) => (n === null ? "–" : `${n}/10`);
const sourceOf = (q: BankQuestion) => q.label ?? SOURCE_LABEL[q.category];

/** One plain status per question: weak spot, practised (with best score) or not tried. */
function statusOf(q: BankQuestion) {
  if (q.weak) return { dot: "bg-pink", text: `Weak spot · ${attemptsText(q.attempts)}` };
  if (q.practised) return { dot: "bg-action", text: `Practised · Best ${scoreText(q.best)}` };
  return { dot: "border border-muted", text: "Not tried yet" };
}

function words(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

/** Questions: list on the left (search + filter chips), the reading pane on the right. */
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
  const searchId = useId();
  const [questions, setQuestions] = useState(initialQuestions);
  const [reviews, setReviews] = useState(initialReviews);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(initialQuestions.some((q) => q.id === initial) ? initial! : initialQuestions[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<null | "feedback" | "hint" | "model">(null);
  const [note, setNote] = useState<string | null>(null);
  const [showModel, setShowModel] = useState<Record<string, boolean>>({});
  const lock = useRef(false);
  const pane = useRef<HTMLHeadingElement>(null);

  const term = search.trim().toLowerCase();
  const list = useMemo(
    () => questions.filter((q) => matches(q, filter) && (!term || q.text.toLowerCase().includes(term))),
    [questions, filter, term],
  );
  const current = questions.find((q) => q.id === selected) ?? questions[0];
  const count = (...cats: Category[]) => questions.filter((q) => cats.includes(q.category)).length;
  const draft = drafts[current.id] ?? "";
  const n = words(draft);
  const review = reviews[current.id];
  const unlocked = (current.best ?? 0) >= MODEL_UNLOCK;
  const filters = FILTERS.map((f) => ({ ...f, count: questions.filter((q) => matches(q, f.key)).length })).filter(
    (f) => f.count > 0 || f.key === "all" || f.key === filter,
  );

  function pick(id: string) {
    setSelected(id);
    setNote(null);
    // On phones the reading pane sits below the list: bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => pane.current?.focus());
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

  const st = statusOf(current);

  return (
    <div className="grid overflow-hidden rounded-panel border border-line bg-panel lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
      {/* LIST: search, filter chips, then every question in this filter. */}
      <div className="flex min-w-0 flex-col border-line max-lg:border-b lg:border-r">
        <div className="flex flex-col gap-3 p-4">
          <label htmlFor={searchId} className="sr-only">
            Search questions
          </label>
          <div className="relative flex items-center">
            <Icon name="search" className="pointer-events-none absolute left-3 icon-md text-muted" />
            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions"
              className={cn(fieldClasses("dark", false), "h-control-md pl-10")}
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter questions">
            {filters.map((f) => {
              const on = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "tap-target inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-3 text-caption font-semibold transition-colors duration-fast ease-standard",
                    on ? "bg-fg-strong text-bg" : "border border-line text-fg hover:bg-card-2",
                  )}
                >
                  {f.label} <span className="tabular-nums">{f.count}</span>
                </button>
              );
            })}
          </div>
          <p className="text-caption text-muted" data-testid="question-sources">
            {count("role", "company")} from the job and company · {count("behavioural")} behavioural · {count("resume")} from your CV
          </p>
        </div>

        <ul aria-label="Questions" data-testid="question-list" className="max-h-[360px] overflow-y-auto border-t border-line lg:max-h-[min(640px,calc(100dvh-320px))] lg:min-h-[420px]">
          {list.length === 0 && (
            <li className="px-4 py-8 text-center text-body text-muted">
              {term ? "No questions match that search." : "Nothing here. Every question in this filter is practised."}
            </li>
          )}
          {list.map((q) => {
            const active = q.id === current.id;
            const s = statusOf(q);
            return (
              <li key={q.id} className="border-b border-line last:border-b-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => pick(q.id)}
                  className={cn(
                    "flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors duration-fast ease-standard focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-focus",
                    active ? "bg-card-3 shadow-[inset_3px_0_0_var(--color-action)]" : "hover:bg-card-2",
                  )}
                >
                  <span className="line-clamp-2 text-body font-semibold text-fg-strong">{q.text}</span>
                  <span className={cn("flex min-w-0 flex-wrap items-center gap-x-2 text-caption", active ? "text-fg" : "text-muted")}>
                    <span>{sourceOf(q)}</span>
                    <span aria-hidden>·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", s.dot)} />
                      {s.text}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* READING PANE: the question, why they ask, your answer, then Naisha's feedback. */}
      <article aria-labelledby="practice" className="min-w-0 p-6 sm:p-8">
        <p className="text-caption font-semibold text-muted">
          {sourceOf(current)} · <span data-testid="studio-badge">{st.text}</span>
        </p>
        <h2 id="practice" ref={pane} tabIndex={-1} className="mt-2 max-w-[720px] scroll-mt-24 text-h2 text-pretty text-fg-strong focus:outline-none">
          {current.text}
        </h2>

        <h3 className="mt-5 text-body font-semibold text-fg-strong">Why they ask</h3>
        <p className="mt-1 max-w-[640px] text-body text-pretty text-fg">{current.why ?? "To see how clearly you think on your feet about this."}</p>

        {current.hint && (
          <div className="mt-4 flex max-w-[640px] items-start gap-3 rounded-field border border-line bg-card-2 p-4" data-testid="hint">
            <Icon name="lightbulb" className="mt-0.5 icon-md shrink-0 text-muted" />
            <p className="text-body text-fg">{current.hint}</p>
          </div>
        )}

        <div className="mt-6 flex max-w-[720px] flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <label htmlFor="draft" className="text-body font-semibold text-fg-strong">
              Your answer
            </label>
            <span className="text-caption text-muted tabular-nums" aria-live="polite">
              {n} word{n === 1 ? "" : "s"} · aim for 150 to 200
            </span>
          </div>
          <textarea
            id="draft"
            rows={5}
            maxLength={6000}
            value={draft}
            placeholder="Type your answer the way you'd say it."
            aria-describedby="feedback-note"
            aria-invalid={note !== null && n < MIN_WORDS ? true : undefined}
            className={cn(fieldClasses("dark", note !== null && n < MIN_WORDS), "resize-y py-3 leading-relaxed")}
            onChange={(e) => {
              setDrafts((d) => ({ ...d, [current.id]: e.target.value }));
              if (note) setNote(null);
            }}
          />
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button onClick={() => void feedback()} disabled={busy !== null} loading={busy === "feedback"} icon="bolt" aria-describedby="feedback-note">
              {busy === "feedback" ? "Naisha is reading…" : review ? "Get feedback again" : "Get feedback"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void hint()}
              disabled={busy !== null || !!current.hint}
              loading={busy === "hint"}
              icon="lightbulb"
              aria-describedby="feedback-note"
            >
              {current.hint ? "Hint used" : busy === "hint" ? "Thinking…" : "Hint (1 left)"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void modelAnswer()}
              disabled={busy !== null || !unlocked}
              loading={busy === "model"}
              icon={unlocked ? "lock_open" : "lock"}
              aria-expanded={unlocked ? !!showModel[current.id] : undefined}
              aria-describedby="feedback-note"
            >
              {showModel[current.id] ? "Hide model answer" : "Model answer"}
            </Button>
          </div>
          <p id="feedback-note" className={cn("text-caption", note ? "font-semibold text-danger" : "text-muted")} role={note ? "alert" : undefined}>
            {note ??
              `At least ${MIN_WORDS} words. Under ${WEAK_BELOW}/10 goes on your weak-spot list. ${unlocked ? "Model answer unlocked." : `Score ${MODEL_UNLOCK}+ to unlock the model answer.`}`}
          </p>
          {showModel[current.id] && current.modelAnswer && (
            <div className="mt-2 rounded-field border border-line bg-card-2 p-4" data-testid="model-answer">
              <p className="text-caption font-semibold text-muted">Model answer · built from your CV</p>
              <p className="mt-2 whitespace-pre-line text-body text-fg">{current.modelAnswer}</p>
            </div>
          )}
        </div>

        {/* Naisha's feedback on the latest attempt. */}
        <section aria-labelledby="review-title" aria-live="polite" data-testid="review-card" className="mt-8 max-w-[720px] border-t border-line pt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 id="review-title" className="text-h3 text-fg-strong">
                Naisha&apos;s feedback
              </h3>
              <p className="mt-1 text-caption text-muted">Scored like a {company || "hiring"} interviewer would</p>
            </div>
            <p className="shrink-0 text-right">
              <span className="block text-caption text-muted">Score</span>
              <span className="font-unbounded text-h2 font-bold text-fg-strong tabular-nums" data-testid="critic-score">
                {review ? review.feedback.overall : "–"}
                <span className="text-body font-semibold text-muted">/10</span>
              </span>
            </p>
          </div>

          {review ? (
            <div className="mt-4 flex flex-col gap-4">
              <p className="text-caption text-muted tabular-nums">
                Structure {review.feedback.scores.structure} · Specifics {review.feedback.scores.specificity} · Relevance {review.feedback.scores.relevance} · Confidence{" "}
                {review.feedback.scores.confidence}
              </p>
              <p className="text-body-l text-pretty text-fg-strong">{review.feedback.verdict}</p>
              {review.feedback.strengths.length > 0 && (
                <p className="text-body text-fg">
                  <span className="font-semibold text-fg-strong">What worked: </span>
                  {review.feedback.strengths.join(" ")}
                </p>
              )}
              {review.feedback.fixes.length > 0 && (
                <div>
                  <p className="text-body font-semibold text-fg-strong">Fix next time</p>
                  <ul className="mt-2 flex flex-col gap-2">
                    {review.feedback.fixes.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-body text-fg">
                        <Icon name="arrow_right" className="mt-0.5 icon-sm shrink-0 text-muted" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-4 text-body text-muted">No feedback yet. Write your answer above and press Get feedback.</p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {current.weak ? (
              <span className="inline-flex items-center gap-1.5 text-body font-semibold text-fg-strong" data-testid="weak-sticker">
                <span aria-hidden className="size-2 rounded-full bg-pink" />
                On your weak-spot list
              </span>
            ) : (
              <span />
            )}
            <ButtonLink href={`/app/jobs/${jobId}/interview`} variant="ghost" size="sm" icon="mic" iconRight="arrow_forward">
              Practise out loud with Naisha
            </ButtonLink>
          </div>
        </section>
      </article>
    </div>
  );
}
