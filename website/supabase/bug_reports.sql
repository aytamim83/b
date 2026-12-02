-- Run after supabase/schema.sql in the Supabase SQL Editor.
-- Bug reports are private to the authenticated user who created them.

create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 3 and 120),
  description text not null check (char_length(btrim(description)) between 5 and 4000),
  severity text not null default 'medium'
    check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'resolved')),
  language text not null default 'general'
    check (language in ('general', 'c', 'cpp', 'python', 'java', 'javascript', 'typescript', 'other')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists bug_reports_user_updated_idx
  on public.bug_reports(user_id, updated_at desc);
create index if not exists bug_reports_user_status_idx
  on public.bug_reports(user_id, status);
create index if not exists bug_reports_user_severity_idx
  on public.bug_reports(user_id, severity);

create or replace function public.touch_bug_report_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists bug_reports_updated_at on public.bug_reports;
create trigger bug_reports_updated_at
  before update on public.bug_reports
  for each row execute function public.touch_bug_report_updated_at();

alter table public.bug_reports enable row level security;

drop policy if exists "bug reports owner select" on public.bug_reports;
create policy "bug reports owner select"
  on public.bug_reports for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "bug reports owner insert" on public.bug_reports;
create policy "bug reports owner insert"
  on public.bug_reports for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "bug reports owner update" on public.bug_reports;
create policy "bug reports owner update"
  on public.bug_reports for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "bug reports owner delete" on public.bug_reports;
create policy "bug reports owner delete"
  on public.bug_reports for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on public.bug_reports from public, anon, authenticated;
grant select, insert, update, delete on public.bug_reports to authenticated;
