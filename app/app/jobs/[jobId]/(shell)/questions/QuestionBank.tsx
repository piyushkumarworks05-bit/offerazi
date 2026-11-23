"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { sampleQuestions, type SampleQuestion } from "@/lib/sample";

type Filter = "all" | SampleQuestion["category"] | "todo";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "role", label: "Role" },
  { key: "resume", label: "Résumé" },
  { key: "behavioural", label: "Behavioural" },
  { key: "company", label: "Company" },
  { key: "todo", label: "Not practised" },
];

function matches(q: SampleQuestion, f: Filter) {
  if (f === "all") return true;
  if (f === "todo") return !q.practised;
  return q.category === f;
}

/* Stitch 09 tag colours and tilts. */
const SOURCE_TONE: Record<SampleQuestion["source"], string> = { reported: "bg-gold", cv: "bg-violet", similar: "bg-sky", ai: "bg-violet" };
const TILTS = ["group-hover:rotate-[-1deg]", "group-hover:rotate-[-2deg]", "group-hover:rotate-[2deg]"];
const STATUS = {
  weak: { dot: "bg-pink", label: "text-pink", text: "Weak spot", result: "text-pink font-bold" },
  unanswered: { dot: "bg-outline", label: "text-outline group-hover:text-on-surface transition-colors", text: "Unanswered", result: "text-outline" },
  practised: { dot: "bg-lime", label: "text-lime", text: "Practised", result: "text-lime font-bold" },
} as const;

function words(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

export function QuestionBank({ jobId, company }: { jobId: string; company: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState(sampleQuestions[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [pinned, setPinned] = useState<Record<string, boolean>>({});
  const list = useMemo(() => sampleQuestions.filter((q) => matches(q, filter)), [filter]);
  const current = sampleQuestions.find((q) => q.id === selected) ?? sampleQuestions[0];
  const count = (s: SampleQuestion["source"]) => sampleQuestions.filter((q) => q.source === s).length;
  const draft = drafts[current.id] ?? "";
  const n = words(draft);
  const studioBadge = current.status === "weak" ? "Weak Spot • 1 Attempt" : current.status === "practised" ? "Practised" : "Unanswered";
  const hasReview = current.id === "q1";

  return (
    <>
      {/* Filter Strip + Sourcing Telemetry Bar */}
      <div className="mt-space-lg flex flex-wrap items-center justify-between gap-space-md pt-space-md bg-surface-container-lowest p-space-md rounded-xl mb-space-xl">
        <div className="flex items-center flex-wrap gap-space-xs" id="filter-group" role="group" aria-label="Filter questions">
          {FILTERS.map((f) => {
            const on = filter === f.key;
            const c = sampleQuestions.filter((q) => matches(q, f.key)).length;
            const cls = on
              ? "bg-lime text-ink font-bold shadow-[2px_2px_0px_#000000] transition-transform active:scale-95"
              : f.key === "todo"
                ? "bg-card-dark text-pink hover:bg-surface-container-high transition-colors"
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
        <div className="flex items-center gap-space-md text-outline font-label-caps text-label-caps bg-ink px-space-md py-space-sm rounded-lg shadow-inner flex-wrap">
          <div className="flex items-center gap-space-xs">
            <span aria-hidden className="w-2 h-2 rounded-full bg-gold"></span>
            <span className="text-on-surface">{count("reported")} Reported</span>
          </div>
          <span aria-hidden className="text-surface-variant">•</span>
          <div className="flex items-center gap-space-xs">
            <span aria-hidden className="w-2 h-2 rounded-full bg-sky"></span>
            <span className="text-on-surface">{count("similar")} Similar Co.</span>
          </div>
          <span aria-hidden className="text-surface-variant">•</span>
          <div className="flex items-center gap-space-xs">
            <span aria-hidden className="w-2 h-2 rounded-full bg-violet"></span>
            <span className="text-on-surface">{count("ai") + count("cv")} AI-generated</span>
          </div>
        </div>
      </div>

      {/* Two Columns Split Layout (45% vs 55%) */}
      <div className="grid grid-cols-12 gap-space-lg items-start mb-space-xl">
        {/* LEFT COLUMN: Question List */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-space-md">
          <div className="flex items-center justify-between px-space-xs pb-space-xs">
            <div className="flex items-center gap-space-sm">
              <h2 className="font-headline-md text-headline-md text-primary tracking-wide">LEAKED REPERTOIRE</h2>
              <span className="bg-surface-container text-lime font-label-caps text-label-caps px-space-xs py-1 rounded">SORT: IMPACT</span>
            </div>
            <div className="flex items-center gap-space-xs text-outline transition-colors">
              <span aria-hidden className="material-symbols-outlined text-[20px]">filter_list</span>
              <span className="font-label-caps text-label-caps uppercase">{list.length} shown</span>
            </div>
          </div>
          <ul className="flex flex-col gap-space-sm" aria-label="Questions">
            {list.length === 0 && (
              <li className="bg-card-dark p-space-lg rounded-xl border border-dashed border-border-dark font-body-sm text-body-sm text-on-surface-variant text-center">
                Nothing here. Every question in this filter is practised.
              </li>
            )}
            {list.map((q, i) => {
              const active = q.id === current.id;
              const st = STATUS[q.status];
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(q.id)}
                    className={
                      "w-full text-left group relative p-space-lg rounded-xl transition-all cursor-pointer hover:ring-2 hover:ring-lime " +
                      (active ? "bg-surface-container border border-lime shadow-[4px_4px_0_#000000]" : "bg-card-dark shadow-[2px_2px_0_#000000] hover:bg-surface-container border border-border-dark active:scale-[0.98]")
                    }
                  >
                    <span className="flex items-center justify-between mb-space-sm">
                      <span className="flex items-center gap-space-xs">
                        <span aria-hidden className={`w-2.5 h-2.5 rounded-full ${st.dot}`}></span>
                        <span className={`font-label-caps text-label-caps uppercase tracking-wider ${st.label} ${active ? "font-bold" : ""}`}>{st.text}</span>
                      </span>
                      <span className={`inline-block px-space-xs py-[2px] ${SOURCE_TONE[q.source]} text-ink font-label-caps text-label-caps rounded-sm uppercase font-black transition-transform ${TILTS[i % TILTS.length]}`}>
                        {q.sourceLabel}
                      </span>
                    </span>
                    <span
                      className={
                        "block line-clamp-2 group-hover:text-lime transition-colors " +
                        (active ? "font-title-lg text-title-lg text-primary leading-tight" : "font-title-md text-title-md text-on-surface")
                      }
                    >
                      {q.text}
                    </span>
                    <span className="flex items-center justify-between mt-space-md pt-space-xs text-outline font-body-sm text-body-sm">
                      {active && q.status === "weak" ? (
                        <span className="flex items-center gap-1 text-on-surface-variant font-semibold">
                          <span aria-hidden className="material-symbols-outlined text-gold text-[16px]">bolt</span>
                          {q.meta}
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">{q.meta}</span>
                      )}
                      <span className={st.result}>{q.result}</span>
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
            className="bg-paper text-ink p-space-lg rounded-2xl shadow-[4px_4px_0_#000000] border-2 border-ink flex flex-col transition-all hover:-translate-y-3 hover:shadow-[10px_14px_0_#000000] duration-300 ease-out hover:border-lime motion-reduce:hover:translate-y-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-space-sm pb-space-sm">
              <div className="flex items-center gap-space-xs flex-wrap">
                <span className="px-space-xs py-[2px] bg-pink text-primary font-label-caps text-label-caps rounded-sm font-bold uppercase shadow-[1px_1px_0_#000000]">{studioBadge}</span>
                <span className="text-ink opacity-75 font-body-sm text-body-sm">• {current.meta}</span>
              </div>
              <button
                type="button"
                aria-pressed={!!pinned[current.id]}
                onClick={() => setPinned((p) => ({ ...p, [current.id]: !p[current.id] }))}
                className="text-ink hover:text-orange flex items-center gap-1 font-body-sm text-body-sm font-semibold transition-colors cursor-pointer"
              >
                <span aria-hidden className="material-symbols-outlined text-[16px]">{pinned[current.id] ? "bookmark_added" : "bookmark"}</span>
                <span>{pinned[current.id] ? "Pinned" : "Pin Question"}</span>
              </button>
            </div>
            <h2 id="practice" className="font-headline-md text-headline-md text-ink mt-space-xs tracking-tight">
              &quot;{current.text}&quot;
            </h2>
            <details open className="mt-space-md bg-ink border border-border-dark rounded-xl p-space-md shadow-sm group/drawer">
              <summary className="flex items-center justify-between cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-space-xs">
                  <span aria-hidden className="material-symbols-outlined text-orange text-[20px]">psychology_alt</span>
                  <span className="font-title-md text-title-md text-primary font-bold uppercase tracking-wider">Why they ask this (The Subtext)</span>
                </span>
                <span aria-hidden className="material-symbols-outlined text-on-surface-variant transition-transform group-open/drawer:rotate-180">expand_more</span>
              </summary>
              <div className="mt-space-sm pt-space-xs text-on-surface font-body-md text-body-md leading-relaxed">{current.why}</div>
            </details>
            <div className="mt-space-lg flex flex-col">
              <div className="flex items-center justify-between pb-space-xs px-space-xs">
                <label htmlFor="draft" className="font-label-caps text-label-caps text-ink/75 font-bold uppercase tracking-wider">
                  YOUR DRAFT • STAR METHOD RIGOR
                </label>
                <span className="font-label-caps text-label-caps text-ink bg-lime px-space-xs py-[2px] rounded font-bold shadow-[1px_1px_0_#000000]">KEPT ON THIS SCREEN</span>
              </div>
              <div className="relative w-full rounded-xl bg-ink border-2 border-border-dark p-space-md shadow-sm focus-within:border-lime">
                <textarea
                  id="draft"
                  className="w-full bg-transparent text-primary font-body-md text-body-md focus:outline-none resize-none leading-relaxed placeholder:text-outline"
                  placeholder="Type like nobody's judging. Naisha will, later."
                  rows={7}
                  value={draft}
                  onChange={(e) => setDrafts((d) => ({ ...d, [current.id]: e.target.value }))}
                />
                <div className="flex items-center justify-between pt-space-sm border-t border-border-dark text-on-surface-variant font-body-sm text-body-sm">
                  <div className="flex items-center gap-space-xs">
                    <span aria-hidden className={`material-symbols-outlined text-[16px] ${n >= 150 ? "text-lime" : "text-outline"}`}>verified</span>
                    <span className="text-primary font-bold" aria-live="polite">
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
                    disabled
                    aria-describedby="feedback-note"
                    className="flex items-center gap-space-xs bg-lime text-ink font-title-md text-title-md px-space-lg py-space-sm rounded-full shadow-[2px_2px_0px_#000000] hover:bg-primary-fixed-dim transition-all active:scale-[0.98] border border-ink disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span aria-hidden className="material-symbols-outlined text-[20px]">bolt</span>
                    <span>Get feedback</span>
                  </button>
                  <button
                    type="button"
                    disabled
                    aria-describedby="feedback-note"
                    className="flex items-center gap-space-xs bg-ink/10 text-ink font-title-md text-title-md px-space-md py-space-sm rounded-full hover:bg-ink/15 transition-colors border border-ink/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span aria-hidden className="material-symbols-outlined text-orange text-[18px]">lightbulb</span>
                    <span>Hint (1 left)</span>
                  </button>
                </div>
                <div className="relative group">
                  <button className="flex items-center gap-space-xs bg-ink/5 text-ink/40 font-title-md text-title-md px-space-md py-space-sm rounded-full cursor-not-allowed opacity-60 border border-ink/10" disabled type="button" aria-describedby="model-note">
                    <span aria-hidden className="material-symbols-outlined text-[18px]">lock</span>
                    <span>Model answer</span>
                  </button>
                  <div id="model-note" role="tooltip" className="absolute bottom-full right-0 mb-2 hidden group-hover:block bg-ink text-paper font-body-sm text-body-sm px-space-sm py-1 rounded shadow-lg whitespace-nowrap z-30">
                    Unlocked after passing 7/10
                  </div>
                </div>
              </div>
              <p id="feedback-note" className="mt-space-sm font-body-sm text-[12px] text-ink/70 font-semibold">
                AI feedback and hints arrive in a later update. Your draft stays on this screen for now.
              </p>
            </div>
          </section>

          {/* Live AI Feedback Card ("Naisha's Roast & Review") */}
          <section aria-label="Naisha's review" className="relative bg-paper text-ink p-space-lg rounded-2xl shadow-[4px_4px_0_#000000] overflow-hidden hover:-translate-y-3 hover:shadow-[10px_14px_0_#000000] duration-300 ease-out motion-reduce:hover:translate-y-0">
            <div aria-hidden className="relative mb-space-lg -mx-space-lg flex items-center pointer-events-none select-none">
              <div className="w-5 h-7 bg-background rounded-r-full shrink-0"></div>
              <div className="flex-1 mx-2 h-0 border-t-2 border-dashed border-ink/40"></div>
              <div className="w-5 h-7 bg-background rounded-l-full shrink-0"></div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-space-md pb-space-lg border-b border-dashed border-ink/20">
              <div className="flex items-center gap-space-md">
                <div aria-hidden className="w-12 h-12 rounded-full bg-pink text-paper flex items-center justify-center font-headline-md text-headline-md shadow-[2px_2px_0_#000000] shrink-0">N</div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <h3 className="font-headline-md text-headline-md tracking-wider leading-none">BOX OFFICE TELEMETRY</h3>
                    <span className="bg-ink text-lime font-sticker-label text-sticker-label px-space-xs py-[2px] uppercase -rotate-2 rounded-sm shadow-[1px_1px_0_#000000]">{hasReview ? "SAMPLE ROAST" : "NO ROAST YET"}</span>
                  </div>
                  <p className="font-body-md text-[14px] text-ink/80 mt-1 font-normal">Naisha AI • Simulating {company} VP of Product</p>
                </div>
              </div>
              <div className="text-right shrink-0 bg-ink/5 px-space-md py-space-xs rounded-xl border border-ink/10">
                <span className="block font-label-caps text-label-caps uppercase text-ink/60 font-bold tracking-wider">CRITIC SCORE</span>
                <div className="font-headline-md text-headline-md text-ink leading-tight">
                  {hasReview ? "4.3" : "–"}
                  <span className="text-[16px] text-ink/60 font-semibold">/10</span>
                </div>
              </div>
            </div>

            {hasReview ? (
              <>
                <div className="border-b border-dashed border-ink/20 my-space-lg"></div>
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[16px] font-bold text-ink uppercase tracking-wide">Critique Feedback</h3>
                    <span className="font-body-sm text-[14px] font-normal text-ink/70">2 improvement flags</span>
                  </div>
                  <div className="flex flex-col gap-space-sm">
                    <div className="bg-ink/5 p-space-md rounded-xl flex items-start gap-space-sm border border-ink/10">
                      <span aria-hidden className="material-symbols-outlined text-pink text-[20px] shrink-0 mt-0.5">priority_high</span>
                      <div className="flex flex-col gap-1">
                        <h4 className="text-[16px] font-bold text-ink leading-tight">&quot;Good story. No numbers. Add one.&quot;</h4>
                        <span className="text-[14px] font-normal text-ink/80 leading-relaxed">Mention target baseline mandate fail percentage (e.g. &quot;bringing bank gateway drop-off below 4.2%&quot;).</span>
                      </div>
                    </div>
                    <div className="bg-ink/5 p-space-md rounded-xl flex items-start gap-space-sm border border-ink/10">
                      <span aria-hidden className="material-symbols-outlined text-orange text-[20px] shrink-0 mt-0.5">warning</span>
                      <div className="flex flex-col gap-1">
                        <h4 className="text-[16px] font-bold text-ink leading-tight">&quot;Use STAR: you skipped from Situation straight to &apos;and it worked&apos;.&quot;</h4>
                        <span className="text-[14px] font-normal text-ink/80 leading-relaxed">Clarify YOUR individual analytics recommendation vs what the engineering team shipped.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="my-space-lg font-body-md text-[14px] text-ink/80 leading-relaxed">
                Naisha hasn&apos;t reviewed this one yet. Rehearse it out loud in the mock interview room to get a score.
              </p>
            )}

            <div className="border-b border-dashed border-ink/20 my-space-lg"></div>
            <div className="flex flex-wrap items-center justify-between gap-space-md pt-space-xs">
              {current.weak ? (
                <div className="inline-flex items-center gap-space-xs px-space-md py-space-sm bg-pink text-primary font-sticker-label text-sticker-label uppercase rotate-[-1deg] shadow-[2px_2px_0_#000000] rounded-sm">
                  <span aria-hidden className="material-symbols-outlined text-[18px]">emergency</span>
                  <span>ADDED TO PLOT HOLES (WEAKNESS TRACKER)</span>
                </div>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-space-sm flex-wrap">
                <Link
                  href={`/app/jobs/${jobId}/interview`}
                  className="inline-flex items-center gap-2 px-space-md py-space-sm rounded-xl border border-ink bg-ink text-paper text-[14px] font-semibold hover:bg-surface-bright hover:border-lime hover:text-lime transition-all shadow-[2px_2px_0_#000000] active:scale-95"
                >
                  <span aria-hidden className="material-symbols-outlined text-[18px] text-pink">mic</span>
                  <span>Re-record with Naisha Voice</span>
                  <span aria-hidden className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
