"use client";

import { useRef, useState } from "react";
import { saveQuizScore } from "@/app/actions/company";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import type { QuizItem } from "@/lib/company";

/** "Quiz me": five questions from the brief, one at a time. */
export function PopQuiz({ jobId, quiz, savedScore }: { jobId: string; quiz: QuizItem[]; savedScore: number | null }) {
  const toast = useToast();
  const [step, setStep] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(savedScore);
  const heading = useRef<HTMLHeadingElement>(null);
  const total = quiz.length;
  const current = step !== null && step < total ? quiz[step] : null;
  const finished = step !== null && step >= total;

  function start() {
    setStep(0);
    setPicked(null);
    setScore(0);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function choose(i: number) {
    if (picked !== null || !current) return;
    setPicked(i);
    if (i === current.answer) setScore((s) => s + 1);
  }

  function next() {
    if (step === null) return;
    const n = step + 1;
    setStep(n);
    setPicked(null);
    if (n >= total) {
      void saveQuizScore(jobId, score).then((res) => {
        if (!res.ok) toast(res.message, "error");
        else setBest(score);
      });
    }
  }

  return (
    <Card as="section" aria-labelledby="quiz-title" data-testid="pop-quiz">
      <div className="flex items-center justify-between gap-3">
        <h2 id="quiz-title" ref={heading} tabIndex={-1} className="text-h3 font-semibold text-fg-strong focus:outline-none">
          Quiz yourself
        </h2>
        {current && (
          <span className="text-caption text-muted tabular-nums">
            {step! + 1} of {total}
          </span>
        )}
      </div>

      {total === 0 ? (
        <p className="mt-2 text-body text-fg">Their website didn&apos;t give us enough facts for a quiz. Read the brief and you&apos;re set.</p>
      ) : current ? (
        <div className="mt-3">
          <p className="text-body-l font-semibold text-fg-strong">{current.q}</p>
          <div className="mt-3 flex flex-col gap-2" role="group" aria-label="Choices">
            {current.options.map((o, i) => {
              const right = picked !== null && i === current.answer;
              const wrong = picked === i && i !== current.answer;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  aria-disabled={picked !== null}
                  className={cn(
                    "min-h-tap rounded-field border px-4 py-3 text-left text-body transition-colors",
                    right ? "border-good bg-good/15 font-semibold text-fg-strong" : wrong ? "border-danger bg-danger/10 text-fg-strong" : "border-line bg-card-2 text-fg",
                    picked === null && "hover:border-muted",
                  )}
                >
                  {o}
                  {right && <span className="sr-only"> (correct answer)</span>}
                  {wrong && <span className="sr-only"> (your answer, wrong)</span>}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="mt-4" aria-live="polite">
              <p className="text-body text-fg">
                <strong className="font-semibold text-fg-strong">{picked === current.answer ? "Right." : "Not quite."}</strong> {current.explain}
              </p>
              <Button variant="secondary" size="md" iconRight="arrow_forward" onClick={next} className="mt-3 w-full">
                {step! + 1 < total ? "Next question" : "See my score"}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-2">
          <p className="text-body text-fg" aria-live="polite">
            {finished
              ? `You got ${score} of ${total}. ${score === total ? "Full marks. You know this company." : "Re-read the brief and go again."}`
              : best !== null
                ? `Last score: ${best} of ${total}. Go again before interview day.`
                : `${total} quick questions to check you remember their numbers, people and plans.`}
          </p>
          <Button variant="secondary" size="md" icon="play_circle" onClick={start} className="mt-4 w-full">
            {finished || best !== null ? "Retake the pop quiz" : "Take the pop quiz"}
          </Button>
        </div>
      )}
    </Card>
  );
}
