"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PublicPage } from "@/components/marketing/PublicHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { Checkbox, Input } from "@/components/ui/Input";
import { flashToast, useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { isDraftComplete, loadDraft, type Draft } from "@/lib/draft";
import { guessCompany, guessRole } from "@/lib/guess";
import { createJobFromDraft } from "@/lib/jobs-client";
import { createClient } from "@/lib/supabase/client";
import { normaliseUrl, validateEmail, validateName, validatePassword } from "@/lib/validation";

type Field = "name" | "email" | "password" | "terms";
type Errors = Partial<Record<Field, string | null>>;

const ROLE_CHIPS = ["Fintech PM", "Founding Eng", "Growth Lead", "AI Architect"];

/** Create an account. With a finished upload draft, it then creates the job and opens onboarding. */
export function SignupForm() {
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [duplicate, setDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState<string | null>(null);

  useEffect(() => {
    // Read the browser draft once on mount (not available during server render).
    const d = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(d);
    if (d?.jd) setRole((r) => r || guessRole(d.jd));
  }, []);

  const validators: Record<Field, () => string | null> = {
    name: () => validateName(name),
    email: () => validateEmail(email),
    password: () => validatePassword(password),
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
        data: { full_name: name.trim(), target_role: role.trim() || null },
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

  const company = draft?.url ? guessCompany(normaliseUrl(draft.url) ?? draft.url) : "";
  const dossier = company || role;

  return (
    <PublicPage current="signup">
      <div className="mx-auto grid w-full max-w-content flex-1 items-start gap-8 px-page py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16 lg:py-16">
        <div className="min-w-0 lg:pt-4">
          <h1 className="font-display text-h1 text-balance text-fg-strong uppercase">Claim your ticket.</h1>
          <p className="mt-3 max-w-xl text-body-l text-pretty text-fg">
            {dossier ? (
              <>
                Create your account and we&apos;ll build your prep for <strong className="text-fg-strong [overflow-wrap:anywhere]">{dossier}</strong>.
              </>
            ) : (
              "Create your account and we'll build your prep for one job."
            )}
          </p>
          <WhatYouGet className="mt-8 hidden lg:block" />
        </div>

        <Card as="section" aria-label="Create your account" pad="lg" className="w-full max-sm:p-6">
          {duplicate && (
            <div role="alert" className="mb-5 flex items-start gap-3 rounded-field border border-danger bg-danger-bg p-4 text-sm">
              <Icon name="error" className="mt-0.5 icon-md text-danger" />
              <p className="text-fg">
                <span className="font-semibold text-fg-strong">That email already has an account.</span>{" "}
                <Link className="font-semibold text-link underline underline-offset-2" href="/login">
                  Log in instead
                </Link>
              </p>
            </div>
          )}
          <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
            <Input
              label="Name"
              autoComplete="name"
              value={name}
              error={errors.name}
              onChange={(e) => {
                setName(e.target.value);
                recheck("name");
              }}
              onBlur={blur("name")}
            />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              error={errors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                recheck("email");
                if (duplicate) setDuplicate(false);
              }}
              onBlur={blur("email")}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              hint="At least 8 characters."
              value={password}
              error={errors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                recheck("password");
              }}
              onBlur={blur("password")}
            />
            <div>
              <Input label="Target role" optional value={role} maxLength={80} placeholder="e.g. Product Analyst" onChange={(e) => setRole(e.target.value)} />
              <div className="mt-2 flex flex-wrap gap-2" aria-label="Role suggestions" role="group">
                {ROLE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    aria-pressed={role === chip}
                    onClick={() => setRole(chip)}
                    className={cn(
                      "press inline-flex h-control-sm items-center rounded-full border px-3 text-sm font-semibold transition-colors",
                      role === chip ? "border-action bg-action text-on-action" : "border-line bg-card-2 text-fg hover:text-fg-strong",
                    )}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
            <Checkbox
              checked={terms}
              error={errors.terms}
              onChange={(v) => {
                setTerms(v);
                if (v) setErrors((x) => ({ ...x, terms: null }));
              }}
            >
              I agree to the{" "}
              <Link className="font-semibold text-link underline underline-offset-2" href="/terms">
                Terms
              </Link>{" "}
              and{" "}
              <Link className="font-semibold text-link underline underline-offset-2" href="/privacy">
                Privacy policy
              </Link>
              .
            </Checkbox>
            <Button type="submit" size="lg" loading={submitting} className="mt-1 w-full">
              {submitting ? (stage ?? "Working…") : "Create account"}
            </Button>
          </form>
          <p className="mt-5 border-t border-line pt-4 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link className="font-semibold text-link hover:underline" href="/login">
              Log in
            </Link>
          </p>
        </Card>

        <WhatYouGet className="lg:hidden" />
      </div>
    </PublicPage>
  );
}

/** A plain list of what the account unlocks. */
function WhatYouGet({ className }: { className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-h3 font-semibold text-fg-strong">What you get</h2>
      <ul className="mt-3 flex flex-col gap-3">
        {[
          "A resume rewritten for this job, using only what's in your CV",
          "A short brief on the company, with sources",
          "Likely interview questions with tips",
          "Mock interviews with Naisha and a scorecard after each",
        ].map((item) => (
          <li key={item} className="flex items-start gap-3 text-body text-fg">
            <Icon name="check_circle" className="mt-0.5 icon-md text-good-fg" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
