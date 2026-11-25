"use client";

import { useRef, useState } from "react";
import { saveQuizScore } from "@/app/actions/company";
import { useToast } from "@/components/ui/Toast";
import type { QuizItem } from "@/lib/company";

/** Stitch 07 lime "Quiz me" card: five questions from the brief, one at a time. */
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

  const card = "bg-lime text-ink rounded-2xl p-6 border-2 border-ink shadow-[4px_4px_0_#000000] relative transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_0_0_#000000] paper-grain-overlay dossier-card-tilt";
  const dark =
    "w-full flex items-center justify-center gap-2 bg-ink text-lime font-body-md text-body-md font-bold py-3 px-4 rounded-xl shadow-[0_3px_0_0_#000000] hover:bg-card-dark active:scale-[0.98] transition-all cursor-pointer border-2 border-ink group";

  return (
    <section className={card} aria-labelledby="quiz-title" data-testid="pop-quiz">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span aria-hidden className="material-symbols-outlined text-ink text-[26px]">electric_bolt</span>
          <h2 id="quiz-title" ref={heading} tabIndex={-1} className="font-headline-md text-headline-md uppercase tracking-wide leading-none text-ink focus:outline-none">
            QUIZ ME ON THIS INTEL
          </h2>
        </div>
        <span className="font-sticker-label text-[11px] bg-ink text-lime px-2.5 py-1 rounded -rotate-2 font-bold uppercase shadow-[0_2px_0_0_#000000] shrink-0">
          {current ? `${step! + 1} / ${total}` : "SPEED DRILL"}
        </span>
      </div>

      {total === 0 ? (
        <p className="font-body-sm text-body-sm font-bold text-ink/85 leading-relaxed">Their website didn&apos;t give us enough facts for a quiz. Read the brief and you&apos;re set.</p>
      ) : current ? (
        <div>
          <p className="font-body-md text-body-md font-bold text-ink mb-3 leading-snug">{current.q}</p>
          <div className="flex flex-col gap-2" role="group" aria-label="Choices">
            {current.options.map((o, i) => {
              const right = picked !== null && i === current.answer;
              const wrong = picked === i && i !== current.answer;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  aria-disabled={picked !== null}
                  className={`text-left p-3 rounded-xl border-2 border-ink font-body-sm text-body-sm font-medium shadow-[0_2px_0_0_#000000] transition-all cursor-pointer ${right ? "bg-ink text-lime" : wrong ? "bg-pink text-paper" : "bg-paper text-ink hover:bg-primary"}`}
                >
                  {o}
                  {right && <span className="sr-only"> (correct answer)</span>}
                  {wrong && <span className="sr-only"> (your answer, wrong)</span>}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="mt-3" aria-live="polite">
              <p className="font-body-sm text-body-sm font-bold text-ink">
                {picked === current.answer ? "Nailed it." : "Not quite."} {current.explain}
              </p>
              <button type="button" onClick={next} className={`${dark} mt-3`}>
                <span className="text-primary font-bold">{step! + 1 < total ? "Next question →" : "See my score →"}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <p className="font-body-sm text-body-sm font-bold text-ink/85 mb-4 leading-relaxed text-left" aria-live="polite">
            {finished
              ? `You got ${score} of ${total}. ${score === total ? "Full marks. You know this company." : "Re-read the brief and go again."}`
              : best !== null
                ? `Last score: ${best} of ${total}. Go again before interview day.`
                : `${total} rapid-fire questions to check you remember their numbers, people and plans before interview day.`}
          </p>
          <button type="button" onClick={start} className={dark}>
            <span aria-hidden className="material-symbols-outlined text-[20px] text-lime group-hover:animate-pulse motion-reduce:animate-none">play_circle</span>
            <span className="text-primary font-bold">{finished || best !== null ? "Retake The Pop Quiz →" : "Take The Pop Quiz →"}</span>
          </button>
        </div>
      )}
    </section>
  );
}
