import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = { title: "Add a job" };

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-2xl py-8 text-center">
      <Chip tone="pink">New production</Chip>
      <h1 className="mt-4 font-display text-h1 leading-none text-fg-strong uppercase">Another premiere?</h1>
      <p className="mt-4 text-lg">
        Every job gets its own prep: a tailored resume, a company brief, likely questions and mock rounds. Bring your CV, the job
        description and the company website.
      </p>
      <ul className="mx-auto mt-8 max-w-sm space-y-3 text-left">
        {[
          ["description", "Your CV (PDF or DOCX, up to 5 MB)"],
          ["content_paste", "The full job description"],
          ["language", "The company's website"],
        ].map(([icon, text]) => (
          <li key={text} className="flex items-center gap-3 rounded-field border border-line bg-card p-3">
            <Icon name={icon} className="text-lime-fg" /> {text}
          </li>
        ))}
      </ul>
      <ButtonLink href="/start" size="lg" icon="add" className="mt-12">
        Start a new job
      </ButtonLink>
    </div>
  );
}
