"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/app/actions/profile";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { flashToast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { clearDraft } from "@/lib/draft";
import { LookPicker } from "@/components/app/LookPicker";
import type { Look, Mode } from "@/lib/look";
import { validateName, validatePassword, validatePhone } from "@/lib/validation";

/** iOS-style grouped list: a small caption above, rows on one card, an optional note below. */
function Group({
  id,
  title,
  note,
  danger,
  children,
}: {
  id: string;
  title: string;
  note?: React.ReactNode;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-8">
      <h2 id={id} className={`px-4 text-caption font-semibold sm:px-6 ${danger ? "text-error" : "text-muted"}`}>
        {title}
      </h2>
      <div className={`mt-2 overflow-hidden rounded-panel border bg-panel ${danger ? "border-danger" : "border-line"}`}>{children}</div>
      {note && <p className="mt-2 px-4 text-caption text-muted sm:px-6">{note}</p>}
    </section>
  );
}

/** One row of a group. Every row but the first gets a hairline on top. */
function Row({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`border-t border-line px-4 py-4 first:border-t-0 sm:px-6 ${className}`}>{children}</div>;
}

export function SettingsForms({
  email,
  fullName,
  phone,
  look,
  mode,
}: {
  email: string;
  fullName: string;
  phone: string;
  look: Look;
  mode: Mode;
}) {
  const router = useRouter();
  const toast = useToast();

  // Profile
  const [name, setName] = useState(fullName);
  const [tel, setTel] = useState(phone);
  const [pErr, setPErr] = useState<{ name?: string | null; phone?: string | null }>({});
  const [savingP, setSavingP] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (savingP) return;
    const errs = { name: validateName(name), phone: validatePhone(tel) };
    setPErr(errs);
    if (errs.name || errs.phone) return;
    setSavingP(true);
    const res = await updateProfile({ fullName: name, phone: tel });
    setSavingP(false);
    if (!res.ok) return toast(res.message, "error");
    toast("Details saved.", "success");
    router.refresh();
  }

  // Password
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwErr, setPwErr] = useState<{ pw?: string | null; pw2?: string | null }>({});
  const [savingPw, setSavingPw] = useState(false);
  const matchError = (a: string, b: string) => (b && a !== b ? "The two passwords don't match." : !b ? "Type the new password again." : null);

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (savingPw) return;
    const errs = { pw: validatePassword(pw), pw2: matchError(pw, pw2) };
    setPwErr(errs);
    if (errs.pw || errs.pw2) return;
    setSavingPw(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setSavingPw(false);
    if (error) {
      const same = /different from the old/i.test(error.message);
      return toast(same ? "That's your current password. Pick a new one." : "Couldn't change your password. Try again.", "error");
    }
    setPw("");
    setPw2("");
    setPwErr({});
    toast("Password changed.", "success");
  }

  // Log out
  const [leaving, setLeaving] = useState(false);
  async function logout() {
    setLeaving(true);
    await createClient().auth.signOut();
    flashToast("You're logged out.", "info");
    router.push("/login");
    router.refresh();
  }

  // Delete
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  async function deleteAccount(e: React.FormEvent) {
    e.preventDefault();
    if (deleting || confirmText !== "DELETE") return;
    setDeleting(true);
    const supabase = createClient();
    try {
      const { data: auth } = await supabase.auth.getUser();
      const uid = auth.user?.id;
      if (!uid) throw new Error("no user");
      const { data: files } = await supabase.storage.from("cvs").list(uid, { limit: 1000 });
      if (files && files.length) {
        await supabase.storage.from("cvs").remove(files.map((f) => `${uid}/${f.name}`));
      }
      const { error } = await supabase.rpc("delete_my_account");
      if (error) throw error;
      await supabase.auth.signOut();
      await clearDraft();
      flashToast("Your account and data are deleted.", "info");
      router.push("/");
      router.refresh();
    } catch {
      setDeleting(false);
      toast("Couldn't delete your account. Try again, or log out and back in first.", "error");
    }
  }

  return (
    <>
      <Group id="settings-profile" title="Profile">
        <form onSubmit={saveProfile} noValidate>
          <Row>
            <Input label="Email" value={email} readOnly disabled hint="Your login email can't be changed yet." />
          </Row>
          <Row>
            <Input
              label="Full name"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (pErr.name) setPErr((p) => ({ ...p, name: validateName(e.target.value) }));
              }}
              onBlur={() => setPErr((p) => ({ ...p, name: validateName(name) }))}
              error={pErr.name}
            />
          </Row>
          <Row>
            <Input
              label="Mobile number"
              optional
              prefix="+91"
              inputMode="numeric"
              autoComplete="tel-national"
              value={tel}
              onChange={(e) => {
                setTel(e.target.value);
                if (pErr.phone) setPErr((p) => ({ ...p, phone: validatePhone(e.target.value) }));
              }}
              onBlur={() => setPErr((p) => ({ ...p, phone: validatePhone(tel) }))}
              error={pErr.phone}
            />
          </Row>
          <Row className="flex justify-end bg-card-2/40">
            <Button type="submit" loading={savingP}>
              Save details
            </Button>
          </Row>
        </form>
      </Group>

      <Group id="settings-look" title="Look">
        <Row>
          <LookPicker key={`${look}-${mode}`} initialLook={look} initialMode={mode} />
        </Row>
      </Group>

      <Group id="settings-account" title="Account">
        <form onSubmit={savePassword} noValidate>
          <Row>
            <p className="text-body font-semibold text-fg-strong">Change password</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Input
                label="New password"
                type="password"
                autoComplete="new-password"
                value={pw}
                onChange={(e) => {
                  setPw(e.target.value);
                  if (pwErr.pw) setPwErr((p) => ({ ...p, pw: validatePassword(e.target.value) }));
                }}
                onBlur={() => pw && setPwErr((p) => ({ ...p, pw: validatePassword(pw) }))}
                error={pwErr.pw}
              />
              <Input
                label="New password again"
                type="password"
                autoComplete="new-password"
                value={pw2}
                onChange={(e) => {
                  setPw2(e.target.value);
                  if (pwErr.pw2) setPwErr((p) => ({ ...p, pw2: matchError(pw, e.target.value) }));
                }}
                onBlur={() => pw2 && setPwErr((p) => ({ ...p, pw2: matchError(pw, pw2) }))}
                error={pwErr.pw2}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button type="submit" variant="secondary" loading={savingPw}>
                Change password
              </Button>
            </div>
          </Row>
        </form>
        <Row className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-body font-semibold text-fg-strong">Log out</p>
            <p className="mt-0.5 text-body text-muted">Log out of Offerazi on this device.</p>
          </div>
          <Button variant="secondary" icon="logout" onClick={logout} loading={leaving}>
            Log out
          </Button>
        </Row>
      </Group>

      <Group id="settings-danger" title="Danger zone" danger>
        <form onSubmit={deleteAccount} noValidate>
          <Row>
            <p className="text-body font-semibold text-fg-strong">Delete account</p>
            <p className="mt-0.5 text-body text-muted">
              This permanently deletes your account, every job, your CVs, interviews and scorecards. It can&apos;t be undone.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <Input label="Type DELETE to confirm" autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
              <Button type="submit" variant="danger" icon="delete_forever" disabled={confirmText !== "DELETE"} loading={deleting}>
                Delete my account
              </Button>
            </div>
          </Row>
        </form>
      </Group>
    </>
  );
}
