"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import { Checkbox, Input } from "@/components/ui/Input";
import { flashToast, useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { isDraftComplete, loadDraft, type Draft } from "@/lib/draft";
import { guessCompany, guessRole } from "@/lib/guess";
import { createJobFromDraft } from "@/lib/jobs-client";
import { createClient } from "@/lib/supabase/client";
import {
  cleanPhone,
  normaliseUrl,
  passwordStrength,
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
} from "@/lib/validation";

type Field = "name" | "email" | "password" | "phone" | "terms";
type Errors = Partial<Record<Field, string | null>>;

const STRENGTH_COLORS = ["bg-[#c53030]", "bg-[#c53030]", "bg-gold", "bg-lime", "bg-lime"];

export function SignupForm() {
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [duplicate, setDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState<string | null>(null);

  useEffect(() => {
    // Read the browser draft once on mount (not available during server render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(loadDraft());
  }, []);

  const validators: Record<Field, () => string | null> = {
    name: () => validateName(name),
    email: () => validateEmail(email),
    password: () => validatePassword(password),
    phone: () => validatePhone(phone),
    terms: () => (terms ? null : "Tick this to accept the terms."),
  };
  const blur = (f: Field) => () => setErrors((e) => ({ ...e, [f]: validators[f]() }));
  const recheck = (f: Field) => {
    if (errors[f]) setErrors((e) => ({ ...e, [f]: null }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const next: Errors = Object.fromEntries((Object.keys(validators) as Field[]).map((f) => [f, validators[f]()]));
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    setDuplicate(false);
    setStage("Creating your account…");
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim(), phone: cleanPhone(phone) },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error || !data.user) {
      setSubmitting(false);
      setStage(null);
      const msg = error?.message.toLowerCase() ?? "";
      if (error?.code === "user_already_exists" || msg.includes("already registered") || msg.includes("already exists")) {
        setDuplicate(true);
        return;
      }
      if (error?.code === "weak_password") {
        setErrors((x) => ({ ...x, password: "That password is too easy to guess. Add more characters." }));
        return;
      }
      toast(error?.status === 429 ? "Too many tries. Wait a minute and try again." : "We couldn't create your account. Please try again.", "error");
      return;
    }

    if (!data.session) {
      // Email confirmation is switched on in Supabase: the user has to confirm first.
      setSubmitting(false);
      setStage(null);
      toast("Check your inbox to confirm your email, then log in.", "info");
      return;
    }

    if (!isDraftComplete(draft)) {
      flashToast(`Welcome, ${name.trim().split(" ")[0]}! Add your job to start the prep.`);
      router.replace("/start");
      return;
    }

    setStage("Uploading your CV…");
    const result = await createJobFromDraft(supabase, data.user.id);
    if (!result.ok) {
      flashToast(`Account created, but ${result.message.charAt(0).toLowerCase()}${result.message.slice(1)}`, "error");
      router.replace("/start");
      return;
    }
    router.replace(`/onboarding/${result.jobId}`);
  }

  const strength = passwordStrength(password);
  const role = draft ? guessRole(draft.jd) : "";
  const company = draft?.url ? guessCompany(normaliseUrl(draft.url) ?? draft.url) : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="mb-4 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] font-bold text-muted">
        <span className="text-pink">● BOX OFFICE LIVE:</span> Step 2 of 2 · Your ticket
      </p>
      <form onSubmit={onSubmit} noValidate className="flex flex-col shadow-[var(--shadow-ticket)] lg:flex-row">
        {/* Main receipt */}
        <div className="ticket-notch-x relative flex-1 rounded-ticket bg-paper p-6 text-on-paper sm:p-10">
          <div className="flex flex-wrap gap-2">
            <Chip tone="pink">First day first show</Chip>
            <Chip tone="paper">★ Admit one</Chip>
          </div>
          <p className="mt-6 flex items-center gap-2 font-mono text-[11px] font-bold text-on-paper-muted">
            <Icon name="theaters" /> OFFERAZI TALKIES 70MM • BOX-OFFICE DISPATCH
          </p>
          <h1 className="mt-1 font-display text-5xl leading-none uppercase sm:text-6xl">Claim your close-up</h1>
          <p className="mt-2 text-sm text-on-paper-muted">One tailored audition script, mock takes with Naisha, zero recruiter surveillance.</p>

          {draft && (draft.cvName || role || company) ? (
            <div className="mt-5 flex flex-wrap gap-2" aria-label="Your job">
              {draft.cvName && (
                <Chip tone="paper" icon="description">
                  {draft.cvName}
                </Chip>
              )}
              {role && (
                <Chip tone="paper" icon="badge">
                  {role}
                </Chip>
              )}
              {company && (
                <Chip tone="paper" icon="apartment">
                  {company}
                </Chip>
              )}
            </div>
          ) : (
            <p className="mt-5 rounded-field border-2 border-dashed border-paper-line p-3 text-sm">
              No job uploaded yet. That&apos;s fine: create your account and we&apos;ll take you to{" "}
              <Link href="/start" className="font-bold underline">
                upload your CV
              </Link>{" "}
              next.
            </p>
          )}

          {duplicate && (
            <div role="alert" className="mt-5 flex items-start gap-2 rounded-field border-2 border-[#c53030] bg-[#fde8e8] p-3 text-sm">
              <Icon name="error" className="mt-0.5 text-[#c53030]" />
              <p>
                That email already has an account.{" "}
                <Link href="/login" className="font-bold underline">
                  Log in instead?
                </Link>{" "}
                Your upload is saved.
              </p>
            </div>
          )}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Input
              tone="paper"
              label="Item 01 · Full name"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                recheck("name");
              }}
              onBlur={blur("name")}
              error={errors.name}
            />
            <Input
              tone="paper"
              label="Item 02 · Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setDuplicate(false);
                recheck("email");
              }}
              onBlur={blur("email")}
              error={errors.email}
            />
            <div className="flex flex-col gap-2">
              <Input
                tone="paper"
                label="Item 03 · Password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  recheck("password");
                }}
                onBlur={blur("password")}
                error={errors.password}
                hint="At least 8 characters."
              />
              {password && (
                <div className="flex items-center gap-2" aria-live="polite">
                  <div className="flex flex-1 gap-1" aria-hidden>
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < strength.score ? STRENGTH_COLORS[strength.score] : "bg-paper-line")} />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-bold">Strength: {strength.label}</span>
                </div>
              )}
            </div>
            <Input
              tone="paper"
              label="Item 04 · Mobile"
              optional
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              prefix="+91"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                recheck("phone");
              }}
              onBlur={blur("phone")}
              error={errors.phone}
            />
          </div>

          <div className="mt-6 rounded-field border-2 border-dashed border-paper-line p-4 font-mono text-xs">
            <p className="mb-2 font-bold">BOX-OFFICE ITEMISATION</p>
            {[
              ["Base admit ticket", "₹0.00"],
              ["Naisha mock rounds (preview)", "₹0.00"],
              ["Company brief & question bank", "₹0.00"],
            ].map(([k, v]) => (
              <p key={k} className="flex justify-between gap-2 py-0.5">
                <span>{k}</span>
                <span>{v}</span>
              </p>
            ))}
            <p className="mt-2 flex justify-between border-t-2 border-on-paper pt-2 font-bold">
              <span>TOTAL FARE</span>
              <span>₹0.00 / FREE PASS</span>
            </p>
          </div>

          <div className="mt-6">
            <Checkbox
              tone="paper"
              checked={terms}
              onChange={(v) => {
                setTerms(v);
                if (v) setErrors((x) => ({ ...x, terms: null }));
              }}
              error={errors.terms}
            >
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="font-bold underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" target="_blank" className="font-bold underline">
                Privacy Policy
              </Link>
              .
            </Checkbox>
          </div>
          <div className="barcode mt-6 h-10 w-56 text-on-paper" aria-hidden />
        </div>

        {/* Stub */}
        <div className="ticket-notch-x relative flex flex-col rounded-ticket border-t-2 border-dashed border-paper-line bg-paper-2 p-6 text-on-paper sm:p-8 lg:w-80 lg:border-t-0 lg:border-l-2">
          <p className="font-mono text-[10px] font-bold text-on-paper-muted">PASS NO. #0094 · STUB</p>
          <p className="font-display text-3xl uppercase">Auditorium pass</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center font-mono">
            {[
              ["SCREEN", "01"],
              ["ROW", "A"],
              ["SEAT", "12"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md border-2 border-on-paper p-2">
                <p className="text-[9px] font-bold">{k}</p>
                <p className="font-display text-2xl">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 flex items-center gap-1 font-mono text-[11px] font-bold">
            <Icon name="hotel_class" /> WHAT YOU GET
          </p>
          <ul className="mt-2 space-y-2 text-sm">
            {["A résumé tailored to this job", "2 mock rounds with Naisha", "A scorecard with real numbers", "An honest director's debrief"].map((t) => (
              <li key={t} className="flex gap-2">
                <Icon name="check" className="text-[18px]" /> {t}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm italic">&ldquo;Makeover, not a fake-over.&rdquo;</p>
          <div className="mt-auto pt-8">
            <Button type="submit" variant="lime" size="lg" iconRight="arrow_forward" loading={submitting} className="w-full">
              {submitting ? stage ?? "Working…" : "Claim ticket & prep"}
            </Button>
            <p className="mt-4 text-center text-sm">
              Already holding a ticket?{" "}
              <Link href="/login" className="font-bold underline">
                Log in here
              </Link>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
