"use client";

import { useState } from "react";
import { applyLook, type Look, type Mode } from "@/lib/look";
import { useToast } from "@/components/ui/Toast";

type Option<T extends string> = { value: T; label: string; hint?: string };

const LOOKS: Option<Look>[] = [
  { value: "filmi", label: "Filmi", hint: "Bold, bright, poster-style." },
  { value: "pro", label: "Pro", hint: "Calm greys and one accent colour." },
];
const MODES: Option<Mode>[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match my device" },
];

/** A row of pill-shaped radio buttons. Arrow keys move between them (native radio group). */
function Segmented<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mt-5">
      <legend className="font-label-caps text-label-caps uppercase text-muted">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-control-sm flex-col justify-center rounded-field border-2 border-line bg-card-2 px-4 py-2 text-sm text-on-surface transition-colors duration-fast ease-standard hover:border-line-strong peer-checked:border-lime peer-checked:bg-lime/15 peer-checked:text-fg-strong peer-checked:*:text-fg-strong peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
              <span className="font-bold">{o.label}</span>
              {o.hint && <span className="text-xs text-muted">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function LookPicker({ initialLook, initialMode }: { initialLook: Look; initialMode: Mode }) {
  const toast = useToast();
  const [look, setLook] = useState(initialLook);
  const [mode, setMode] = useState(initialMode);

  function pick(nextLook: Look, nextMode: Mode) {
    setLook(nextLook);
    setMode(nextMode);
    applyLook(nextLook, nextMode);
    toast(nextLook === "pro" ? "Pro look on. Saved on this device." : "Filmi look on. Saved on this device.", "success");
  }

  return (
    <>
      <p className="mt-2 text-sm text-muted">How the app looks on this device. The website pages stay Filmi.</p>
      <Segmented legend="Look" name="look" options={LOOKS} value={look} onChange={(v) => pick(v, mode)} />
      {look === "pro" && (
        <Segmented legend="Mode" name="mode" options={MODES} value={mode} onChange={(v) => pick(look, v)} />
      )}
    </>
  );
}
