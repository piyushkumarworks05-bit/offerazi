-- Offerazi: initial schema (Milestone 1)
-- Every table has Row Level Security: a user only ever sees their own rows.

create schema if not exists private;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  look text not null default 'filmi' check (look in ('filmi', 'pro')),
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- jobs ----------
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  company_name text not null default '',
  role_title text not null default '',
  jd_text text not null default '',
  company_url text not null default '',
  cv_path text,
  cv_text text,
  interview_date date,
  status text not null default 'onboarding' check (status in ('onboarding', 'active', 'archived')),
  created_at timestamptz not null default now()
);
create index jobs_user_created_idx on public.jobs (user_id, created_at desc);

-- ---------- job_progress ----------
create table public.job_progress (
  job_id uuid not null references public.jobs (id) on delete cascade,
  step text not null check (step in ('overview', 'resume', 'company', 'questions', 'interview', 'scorecard')),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'done')),
  updated_at timestamptz not null default now(),
  primary key (job_id, step)
);

-- ---------- resume_results ----------
create table public.resume_results (
  job_id uuid primary key references public.jobs (id) on delete cascade,
  ats_before int,
  ats_after int,
  keywords_before int,
  keywords_after int,
  missing_skills jsonb not null default '[]',
  changes jsonb not null default '[]',
  accepted jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- ---------- company_briefs ----------
create table public.company_briefs (
  job_id uuid primary key references public.jobs (id) on delete cascade,
  sections jsonb not null default '{}',
  talking_points jsonb not null default '[]',
  questions_to_ask jsonb not null default '[]',
  sources jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- ---------- questions ----------
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  text text not null,
  category text not null check (category in ('role', 'resume', 'behavioural', 'company')),
  source_label text not null,
  why_they_ask text,
  practised boolean not null default false,
  weak boolean not null default false,
  created_at timestamptz not null default now()
);
create index questions_job_idx on public.questions (job_id);

-- ---------- practice_answers ----------
create table public.practice_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  answer_text text not null,
  scores jsonb not null default '{}',
  feedback jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index practice_answers_question_idx on public.practice_answers (question_id);

-- ---------- interviews ----------
create table public.interviews (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  round smallint not null check (round in (1, 2)),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_sec int,
  transcript jsonb not null default '[]',
  plan jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index interviews_job_idx on public.interviews (job_id);

-- ---------- scorecards ----------
create table public.scorecards (
  interview_id uuid primary key references public.interviews (id) on delete cascade,
  overall numeric(3, 1),
  dimensions jsonb not null default '[]',
  delivery_stats jsonb not null default '{}',
  inconsistencies jsonb not null default '[]',
  top_fixes jsonb not null default '[]',
  directors_cut jsonb not null default '[]',
  archetype text,
  verdict text check (verdict in ('HIT', 'SEMI-HIT', 'FLOP')),
  created_at timestamptz not null default now()
);

-- ---------- ownership helpers (private schema, not exposed to the API) ----------
create or replace function private.owns_job(p_job_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.jobs j where j.id = p_job_id and j.user_id = (select auth.uid()));
$$;

create or replace function private.owns_question(p_question_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.questions q join public.jobs j on j.id = q.job_id
    where q.id = p_question_id and j.user_id = (select auth.uid())
  );
$$;

create or replace function private.owns_interview(p_interview_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.interviews i join public.jobs j on j.id = i.job_id
    where i.id = p_interview_id and j.user_id = (select auth.uid())
  );
$$;

grant usage on schema private to authenticated;
grant execute on all functions in schema private to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.job_progress enable row level security;
alter table public.resume_results enable row level security;
alter table public.company_briefs enable row level security;
alter table public.questions enable row level security;
alter table public.practice_answers enable row level security;
alter table public.interviews enable row level security;
alter table public.scorecards enable row level security;

create policy "own profile: read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile: update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "own jobs" on public.jobs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own job_progress" on public.job_progress for all to authenticated
  using (private.owns_job(job_id)) with check (private.owns_job(job_id));
create policy "own resume_results" on public.resume_results for all to authenticated
  using (private.owns_job(job_id)) with check (private.owns_job(job_id));
create policy "own company_briefs" on public.company_briefs for all to authenticated
  using (private.owns_job(job_id)) with check (private.owns_job(job_id));
create policy "own questions" on public.questions for all to authenticated
  using (private.owns_job(job_id)) with check (private.owns_job(job_id));
create policy "own interviews" on public.interviews for all to authenticated
  using (private.owns_job(job_id)) with check (private.owns_job(job_id));
create policy "own practice_answers" on public.practice_answers for all to authenticated
  using (private.owns_question(question_id)) with check (private.owns_question(question_id));
create policy "own scorecards" on public.scorecards for all to authenticated
  using (private.owns_interview(interview_id)) with check (private.owns_interview(interview_id));

-- Only signed-in users touch these tables; anonymous visitors get nothing.
revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ---------- triggers ----------
-- 1. New sign-up -> profile row (name and phone from the sign-up form)
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  );
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- 2. New job -> six prep steps, all "not_started"
create or replace function private.handle_new_job()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.job_progress (job_id, step)
  select new.id, s from unnest(array['overview', 'resume', 'company', 'questions', 'interview', 'scorecard']) as s;
  return new;
end;
$$;
create trigger on_job_created after insert on public.jobs
  for each row execute function private.handle_new_job();

-- ---------- "Delete my account and data" ----------
-- The app deletes the user's CV files first, then calls this. Deleting the auth
-- user cascades to profiles, jobs and everything under jobs.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- Storage: private "cvs" bucket ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cvs', 'cvs', false, 5242880,
  array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
);

-- Files live at cvs/<user id>/<file>. Users can only touch their own folder.
create policy "cvs: read own" on storage.objects for select to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cvs: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cvs: update own" on storage.objects for update to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "cvs: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = (select auth.uid())::text);
