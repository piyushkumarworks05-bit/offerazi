-- Milestone 2: CV reading + résumé tailoring.
-- Adds columns only. Row Level Security policies from 0001 still apply to both tables.

-- CV reading status on the job ("pending" until the text is extracted).
alter table public.jobs
  add column cv_status text not null default 'pending'
    check (cv_status in ('pending', 'done', 'failed')),
  add column cv_error text;

-- Résumé tailoring results and the user's choices.
alter table public.resume_results
  add column status text not null default 'pending'
    check (status in ('pending', 'running', 'done', 'failed')),
  add column error text,
  add column impact_score int check (impact_score between 0 and 10),
  add column seniority_fit int check (seniority_fit between 0 and 10),
  add column parsed_resume jsonb,                          -- the CV split into sections, wording kept as-is
  add column jd_keywords jsonb not null default '[]',      -- keywords taken from the job description
  add column skill_choices jsonb not null default '{}',    -- { "skill": "have" | "dont" }
  add column answers jsonb not null default '{}',          -- { "changeId": "number the user typed" }
  add column rejected jsonb not null default '[]',         -- change ids the user rejected
  add column updated_at timestamptz not null default now();
