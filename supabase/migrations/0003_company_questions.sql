-- Milestone 3: company brief + question bank + practice.
-- Adds columns only. Row Level Security policies from 0001 still apply to every table.

-- Company brief: progress, the quiz, and which website was read.
alter table public.company_briefs
  add column status text not null default 'pending'
    check (status in ('pending', 'running', 'done', 'failed')),
  add column error text,
  add column site_url text,                               -- the website we actually read
  add column quiz jsonb not null default '[]',            -- 5 multiple-choice questions from the brief
  add column quiz_score int check (quiz_score between 0 and 5),
  add column updated_at timestamptz not null default now();

-- Question bank: order, help, and the best practice result.
alter table public.questions
  add column sort smallint not null default 0,
  add column hint text,
  add column model_answer text,
  add column hint_used boolean not null default false,
  add column attempts int not null default 0,
  add column best_score numeric(3, 1) check (best_score between 0 and 10);
create index questions_job_sort_idx on public.questions (job_id, sort);

-- Writing the 40 questions is one job per prep; its progress lives on the job.
alter table public.jobs
  add column questions_status text not null default 'pending'
    check (questions_status in ('pending', 'running', 'done', 'failed')),
  add column questions_error text,
  add column questions_updated_at timestamptz;
