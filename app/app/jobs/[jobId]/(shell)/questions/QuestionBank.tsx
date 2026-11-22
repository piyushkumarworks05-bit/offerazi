"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Chip, FilterChip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Textarea } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { SOURCE_LABEL, sampleQuestions, type SampleQuestion } from "@/lib/sample";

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

export function QuestionBank() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState(sampleQuestions[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const list = useMemo(() => sampleQuestions.filter((q) => matches(q, filter)), [filter]);
  const current = sampleQuestions.find((q) => q.id === selected) ?? sampleQuestions[0];

  return (
    <div className="mt-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter questions">
        {FILTERS.map((f) => (
          <FilterChip key={f.key} active={filter === f.key} onClick={() => setFilter(f.key)} count={sampleQuestions.filter((q) => matches(q, f.key)).length}>
            {f.label}
          </FilterChip>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ul className="space-y-3" aria-label="Questions">
          {list.length === 0 && (
            <li className="rounded-card border border-dashed border-line p-6 text-center text-sm text-muted">Nothing here. Every question in this filter is practised.</li>
          )}
          {list.map((q) => (
            <li key={q.id}>
              <button
                type="button"
                onClick={() => setSelected(q.id)}
                aria-pressed={q.id === current.id}
                className={cn(
                  "w-full rounded-card border-2 bg-card p-4 text-left transition-colors",
                  q.id === current.id ? "border-lime" : "border-line hover:border-muted",
                )}
              >
                <span className="flex flex-wrap gap-1.5">
                  <Chip tone={q.category === "resume" ? "sky" : q.category === "company" ? "violet" : q.category === "behavioural" ? "gold" : "dark"}>
                    {SOURCE_LABEL[q.category]}
                  </Chip>
                  {q.practised ? <Chip tone="lime" icon="check">Practised</Chip> : <Chip>Not practised</Chip>}
                  {q.weak && <Chip tone="pink">Needs work</Chip>}
                </span>
                <span className="mt-2 block text-sm font-semibold text-fg-strong">{q.text}</span>
              </button>
            </li>
          ))}
        </ul>

        <section aria-labelledby="practice" className="h-fit rounded-card border border-line bg-card p-5 lg:sticky lg:top-24">
          <p className="font-mono text-[10px] font-bold tracking-widest text-muted uppercase">Practice · {SOURCE_LABEL[current.category]}</p>
          <h2 id="practice" className="mt-2 font-display text-2xl leading-tight text-fg-strong uppercase">
            {current.text}
          </h2>
          <p className="mt-2 flex items-start gap-2 text-sm text-muted">
            <Icon name="lightbulb" /> Why they ask: {current.why}
          </p>
          <Textarea
            label="Your answer"
            wrapperClassName="mt-4"
            value={drafts[current.id] ?? ""}
            onChange={(e) => setDrafts((d) => ({ ...d, [current.id]: e.target.value }))}
            placeholder="Type it the way you'd say it. Aim for about 90 seconds out loud."
            hint="Your answer stays on this screen for now."
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="lime" icon="auto_awesome" disabled aria-describedby="feedback-note">
              Get feedback
            </Button>
            <p id="feedback-note" className="text-xs text-muted">
              AI feedback on answers arrives in a later update.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
