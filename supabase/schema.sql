-- BugNex Supabase PostgreSQL schema
-- Run this entire file once in Supabase SQL Editor.
-- The frontend must use only the Project URL and publishable (anon) key.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.debugging_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null check (language in ('c', 'cpp', 'python', 'java')),
  submitted_code text not null check (char_length(submitted_code) between 1 and 30000),
  detected_errors text not null default '' check (char_length(detected_errors) <= 2000),
  error_explanations text not null default '' check (char_length(error_explanations) <= 5000),
  suggested_solutions text not null default '' check (char_length(suggested_solutions) <= 5000),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (char_length(category) between 1 and 80),
  total_questions integer not null check (total_questions between 1 and 500),
  correct_answers integer not null check (correct_answers between 0 and 500),
  score integer not null check (score between 0 and 500),
  completed_at timestamptz not null default timezone('utc', now()),
  check (correct_answers <= total_questions),
  check (score <= total_questions)
);

create index if not exists debugging_history_user_created_idx
  on public.debugging_history(user_id, created_at desc);
create index if not exists debugging_history_language_idx
  on public.debugging_history(language);
create index if not exists quiz_results_user_completed_idx
  on public.quiz_results(user_id, completed_at desc);
create index if not exists quiz_results_score_idx
  on public.quiz_results(score desc);

alter table public.profiles enable row level security;
alter table public.debugging_history enable row level security;
alter table public.quiz_results enable row level security;

-- Profile rows are private to their owner; the leaderboard view is the public surface.
drop policy if exists "profiles public display names" on public.profiles;
drop policy if exists "profiles owner select" on public.profiles;
create policy "profiles owner select"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles owner update" on public.profiles;
create policy "profiles owner update"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "debug history owner select" on public.debugging_history;
create policy "debug history owner select"
  on public.debugging_history for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "debug history owner insert" on public.debugging_history;
create policy "debug history owner insert"
  on public.debugging_history for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "debug history owner update" on public.debugging_history;
create policy "debug history owner update"
  on public.debugging_history for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "debug history owner delete" on public.debugging_history;
create policy "debug history owner delete"
  on public.debugging_history for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "quiz results owner select" on public.quiz_results;
create policy "quiz results owner select"
  on public.quiz_results for select
  to authenticated
  using (auth.uid() = user_id);

-- No browser INSERT/UPDATE/DELETE policy is granted for quiz_results.
-- Scores may only be inserted by the validated SECURITY DEFINER function below.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, display_name)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(new.email, 'User'), '@', 1)), 60)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.update_profile_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_profile_updated_at();

create or replace function public.update_display_name(p_display_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text := trim(p_display_name);
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 60 then
    raise exception 'Display name must be between 2 and 60 characters';
  end if;
  update public.profiles set display_name = v_name, updated_at = timezone('utc', now()) where id = auth.uid();
end;
$$;

create or replace function public.save_debugging_session(
  p_language text,
  p_submitted_code text,
  p_detected_errors text default '',
  p_error_explanations text default '',
  p_suggested_solutions text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_code text := left(coalesce(p_submitted_code, ''), 30000);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_language not in ('c', 'cpp', 'python', 'java') then raise exception 'Invalid programming language'; end if;
  if char_length(v_code) < 1 then raise exception 'Submitted code is required'; end if;
  insert into public.debugging_history(
    user_id, language, submitted_code, detected_errors, error_explanations, suggested_solutions
  ) values (
    auth.uid(),
    p_language,
    v_code,
    left(coalesce(p_detected_errors, ''), 2000),
    left(coalesce(p_error_explanations, ''), 5000),
    left(coalesce(p_suggested_solutions, ''), 5000)
  )
  returning id into v_id;

  -- Reasonable free-plan retention: keep the latest 100 private sessions per account.
  delete from public.debugging_history
  where id in (
    select id from public.debugging_history
    where user_id = auth.uid()
    order by created_at desc
    offset 100
  );
  return v_id;
end;
$$;

create or replace function public.clear_debugging_history()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  delete from public.debugging_history where user_id = auth.uid();
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

create or replace function public.submit_quiz_result(
  p_category text,
  p_total_questions integer,
  p_correct_answers integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_category text := trim(p_category);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if char_length(v_category) < 1 or char_length(v_category) > 80 then raise exception 'Invalid quiz category'; end if;
  if p_total_questions < 1 or p_total_questions > 500 then raise exception 'Invalid question count'; end if;
  if p_correct_answers < 0 or p_correct_answers > p_total_questions then raise exception 'Invalid correct-answer count'; end if;

  insert into public.quiz_results(
    user_id, category, total_questions, correct_answers, score, completed_at
  ) values (
    auth.uid(), v_category, p_total_questions, p_correct_answers,
    p_correct_answers, timezone('utc', now())
  )
  returning id into v_id;
  return v_id;
end;
$$;

-- Public aggregate view: display name and approved score data only.
drop view if exists public.public_leaderboard;
create view public.public_leaderboard
with (security_barrier=true)
as
select
  p.display_name,
  count(q.id)::integer as quiz_attempts,
  coalesce(sum(q.score), 0)::integer as total_score
from public.profiles p
join public.quiz_results q on q.user_id = p.id
group by p.id, p.display_name;

revoke all on public.profiles from anon, authenticated;
revoke all on public.debugging_history from anon, authenticated;
revoke all on public.quiz_results from anon, authenticated;
revoke all on public.public_leaderboard from anon, authenticated;
revoke all on function public.update_display_name(text) from public, anon;
revoke all on function public.save_debugging_session(text,text,text,text,text) from public, anon;
revoke all on function public.clear_debugging_history() from public, anon;
revoke all on function public.submit_quiz_result(text,integer,integer) from public, anon;

grant select on public.profiles to authenticated;
grant update(display_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.debugging_history to authenticated;
grant select on public.quiz_results to authenticated;
grant select on public.public_leaderboard to anon, authenticated;

grant execute on function public.update_display_name(text) to authenticated;
grant execute on function public.save_debugging_session(text,text,text,text,text) to authenticated;
grant execute on function public.clear_debugging_history() to authenticated;
grant execute on function public.submit_quiz_result(text,integer,integer) to authenticated;
