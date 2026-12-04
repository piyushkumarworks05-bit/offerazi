"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Checkbox, Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";

/** Group 1 result: the real, rebuilt components (not drawings). Dev-only page. */
export function LiveComponents() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [agree, setAgree] = useState(false);
  const emailError = touched && !/^\S+@\S+\.\S+$/.test(email) ? "That email looks incomplete. Check for a missing @ or dot." : null;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader title="Buttons" />
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" iconRight="arrow_forward">Start the mock interview</Button>
          <Button>Save changes</Button>
          <Button variant="secondary" icon="download">Download PDF</Button>
          <Button variant="ghost">Skip for now</Button>
          <Button variant="danger" icon="delete_forever">Delete account</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small primary</Button>
          <Button size="sm" variant="secondary">Small secondary</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
          <ButtonLink href="/dev/styleguide" variant="secondary" iconRight="open_in_new">Link button</ButtonLink>
        </div>
        <p className="mt-4 text-sm text-muted">
          Sora semibold, sentence case, pill shape, 36 / 44 / 52px tall. Press shrinks to 97% in 120ms (off with reduced motion).
          Old colour names (lime, dark, sky…) still work and map to these four roles.
        </p>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Inputs" />
          <div className="grid gap-5">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched(true)}
              error={emailError}
              hint="We only use it to sign you in."
            />
            <Input label="Password" type="password" placeholder="At least 8 characters" />
            <Input label="Target salary" optional prefix="₹" placeholder="18,00,000" />
            <Textarea label="Notes" placeholder="Anything the interviewer should know" className="min-h-28" />
            <Checkbox checked={agree} onChange={setAgree}>I agree to the terms</Checkbox>
          </div>
        </Card>

        <div className="grid content-start gap-6">
          <Card tone="highlight">
            <p className="text-sm font-semibold text-muted">Next up</p>
            <h3 className="mt-1 text-h2 font-sans">Tailor your resume</h3>
            <p className="mt-2 text-sm text-muted">Highlight card: same surface, lime edge. Used once per screen for the next step.</p>
            <Button className="mt-5" iconRight="arrow_forward">Open Resume</Button>
          </Card>
          <Card>
            <CardHeader title="Default card" action={<Button size="sm" variant="ghost">Edit</Button>} />
            <p className="text-sm text-muted">Solid panel, 1px hairline, 20px corners, 24px padding. No glass, no hard shadow.</p>
          </Card>
          <Card tone="paper">
            <p className="font-anton text-2xl uppercase">Paper card</p>
            <p className="mt-1 text-sm">For the one theatrical moment on a screen, like the ticket.</p>
          </Card>
          <Card>
            <CardHeader title="Toasts" />
            <p className="text-sm text-muted">Bottom centre, solid card, coloured icon only, rises in 200ms.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => toast("Resume saved.")}>Success</Button>
              <Button size="sm" variant="secondary" onClick={() => toast("We couldn't reach the AI. Try again in a moment.", "error")}>
                Error
              </Button>
              <Button size="sm" variant="secondary" onClick={() => toast("Tip: you can change the job link in Settings.", "info")}>
                Info
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
