-- Run after supabase/schema.sql and supabase/bug_reports.sql.
-- XP is written only by trusted database functions/triggers. The browser can read
-- its own progression, but cannot edit XP, reward configuration, or completion rows.

do $$
begin
  if to_regclass('public.bug_reports') is null then
    raise exception 'Run supabase/bug_reports.sql before supabase/supabase-developer-progression.sql';
  end if;
  if to_regclass('public.quiz_results') is null then
    raise exception 'Run supabase/schema.sql before supabase/supabase-developer-progression.sql';
  end if;
end;
$$;

create table if not exists public.developer_levels (
  level smallint primary key check (level between 1 and 8),
  rank text not null unique,
  min_xp integer not null unique check (min_xp >= 0)
);

insert into public.developer_levels(level, rank, min_xp) values
  (1, 'Novice', 0),
  (2, 'Beginner', 100),
  (3, 'Apprentice', 300),
  (4, 'Intermediate', 600),
  (5, 'Advanced', 1000),
  (6, 'Expert', 1600),
  (7, 'Master', 2500),
  (8, 'Elite Developer', 4000)
on conflict (level) do update
set rank = excluded.rank, min_xp = excluded.min_xp;

create table if not exists public.developer_xp_rewards (
  activity_type text primary key,
  activity_label text not null,
  xp_amount integer not null check (xp_amount between 0 and 5000),
  enabled boolean not null default false
);

insert into public.developer_xp_rewards(activity_type, activity_label, xp_amount, enabled) values
  ('bug_report_submitted', 'Valid bug report submitted', 10, true),
  ('challenge_completed', 'Verified coding challenge completed', 30, true),
  ('learning_milestone', 'Learning topic marked complete', 15, true),
  ('code_review_completed', 'Successful code review', 20, false),
  ('verified_programming_task', 'Verified programming task', 25, false)
on conflict (activity_type) do nothing;

create table if not exists public.developer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_xp bigint not null default 0 check (total_xp >= 0),
  last_notified_level smallint not null default 1 check (last_notified_level between 1 and 8),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_type text not null check (
    activity_type in ('bug_report_submitted', 'challenge_completed', 'learning_milestone')
  ),
  activity_key text not null check (char_length(activity_key) between 1 and 160),
  description text not null,
  xp_amount integer not null check (xp_amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, activity_type, activity_key)
);

create table if not exists public.developer_challenges (
  challenge_key text primary key,
  correct_answer_index smallint not null check (correct_answer_index >= 0),
  option_count smallint not null check (option_count > 1),
  active boolean not null default true
);

insert into public.developer_challenges(challenge_key, correct_answer_index, option_count) values
  ('c-semicolon', 0, 3),
  ('python-range', 1, 3),
  ('java-string', 1, 3),
  ('cpp-loop', 0, 3),
  ('python-colon', 1, 3),
  ('c-scanf', 0, 3),
  ('cpp-recursion', 0, 3),
  ('python-sql', 0, 3)
on conflict (challenge_key) do update
set correct_answer_index = excluded.correct_answer_index,
    option_count = excluded.option_count,
    active = excluded.active;

create table if not exists public.developer_challenge_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_key text not null references public.developer_challenges(challenge_key),
  completed_at timestamptz not null default now(),
  primary key (user_id, challenge_key)
);

create table if not exists public.developer_learning_topics (
  topic_key text primary key,
  topic_title text not null,
  active boolean not null default true
);

insert into public.developer_learning_topics(topic_key, topic_title) values
  ('syntax-errors', 'Syntax errors'),
  ('logical-errors', 'Logical errors'),
  ('runtime-errors', 'Runtime errors'),
  ('variables', 'Variables'),
  ('loops', 'Loops'),
  ('functions', 'Functions'),
  ('arrays', 'Arrays'),
  ('pointers', 'Pointers'),
  ('recursion', 'Recursion')
on conflict (topic_key) do update
set topic_title = excluded.topic_title, active = excluded.active;

create table if not exists public.developer_learning_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_key text not null references public.developer_learning_topics(topic_key),
  completed_at timestamptz not null default now(),
  primary key (user_id, topic_key)
);

create table if not exists public.achievements (
  achievement_key text primary key,
  name text not null,
  description text not null,
  icon text not null,
  unlock_condition text not null,
  metric text not null check (metric in ('bug_reports', 'challenges', 'learning_topics', 'all_challenges')),
  threshold integer check (threshold is null or threshold > 0),
  sort_order smallint not null default 0
);

insert into public.achievements(
  achievement_key, name, description, icon, unlock_condition, metric, threshold, sort_order
) values
  ('first-report', 'First Report', 'You added your first valid bug report.', '⌁',
   'Submit one valid bug report.', 'bug_reports', 1, 1),
  ('bug-tracker-25', 'Bug Tracker', 'You have documented 25 valid bug reports.', '▤',
   'Submit 25 valid bug reports.', 'bug_reports', 25, 2),
  ('first-challenge', 'First Challenge', 'You correctly solved your first verified coding challenge.', '◇',
   'Correctly solve one unique coding challenge.', 'challenges', 1, 3),
  ('challenge-five', 'Five Clears', 'You correctly solved five different coding challenges.', '✦',
   'Correctly solve five unique coding challenges.', 'challenges', 5, 4),
  ('challenge-master', 'Challenge Master', 'You correctly solved every active BugNex coding challenge.', '♛',
   'Correctly solve all active coding challenges.', 'all_challenges', null, 5),
  ('learning-explorer', 'Learning Explorer', 'You marked five BugNex learning topics complete.', '▧',
   'Mark five unique learning topics complete.', 'learning_topics', 5, 6)
on conflict (achievement_key) do update
set name = excluded.name,
    description = excluded.description,
    icon = excluded.icon,
    unlock_condition = excluded.unlock_condition,
    metric = excluded.metric,
    threshold = excluded.threshold,
    sort_order = excluded.sort_order;

create table if not exists public.developer_user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_key text not null references public.achievements(achievement_key),
  unlocked_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (user_id, achievement_key)
);

create index if not exists xp_transactions_user_created_idx
  on public.xp_transactions(user_id, created_at desc);
create index if not exists developer_challenge_completions_user_idx
  on public.developer_challenge_completions(user_id, completed_at desc);
create index if not exists developer_learning_completions_user_idx
  on public.developer_learning_completions(user_id, completed_at desc);

alter table public.developer_levels enable row level security;
alter table public.developer_xp_rewards enable row level security;
alter table public.developer_profiles enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.developer_challenges enable row level security;
alter table public.developer_challenge_completions enable row level security;
alter table public.developer_learning_topics enable row level security;
alter table public.developer_learning_completions enable row level security;
alter table public.achievements enable row level security;
alter table public.developer_user_achievements enable row level security;

drop policy if exists "developer profile owner select" on public.developer_profiles;
create policy "developer profile owner select"
  on public.developer_profiles for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "xp transaction owner select" on public.xp_transactions;
create policy "xp transaction owner select"
  on public.xp_transactions for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "challenge completion owner select" on public.developer_challenge_completions;
create policy "challenge completion owner select"
  on public.developer_challenge_completions for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "learning completion owner select" on public.developer_learning_completions;
create policy "learning completion owner select"
  on public.developer_learning_completions for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "achievement catalog read" on public.achievements;
create policy "achievement catalog read"
  on public.achievements for select to authenticated
  using (true);

drop policy if exists "user achievement owner select" on public.developer_user_achievements;
create policy "user achievement owner select"
  on public.developer_user_achievements for select to authenticated
  using (auth.uid() = user_id);

revoke all on public.developer_levels, public.developer_xp_rewards,
  public.developer_profiles, public.xp_transactions, public.developer_challenges,
  public.developer_challenge_completions, public.developer_learning_topics,
  public.developer_learning_completions, public.achievements,
  public.developer_user_achievements from public, anon, authenticated;

grant select on public.developer_profiles, public.xp_transactions,
  public.developer_challenge_completions, public.developer_learning_completions,
  public.achievements, public.developer_user_achievements to authenticated;

create or replace function public.refresh_developer_achievements(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_bug_reports integer;
  v_challenges integer;
  v_learning_topics integer;
  v_all_challenges integer;
begin
  select count(*)::integer into v_bug_reports
  from public.bug_reports where user_id = p_user_id;

  select count(*)::integer into v_challenges
  from public.developer_challenge_completions where user_id = p_user_id;

  select count(*)::integer into v_learning_topics
  from public.developer_learning_completions where user_id = p_user_id;

  select count(*)::integer into v_all_challenges
  from public.developer_challenges where active;

  insert into public.developer_user_achievements(user_id, achievement_key)
  select p_user_id, a.achievement_key
  from public.achievements a
  where
    (a.metric = 'bug_reports' and v_bug_reports >= a.threshold)
    or (a.metric = 'challenges' and v_challenges >= a.threshold)
    or (a.metric = 'learning_topics' and v_learning_topics >= a.threshold)
    or (a.metric = 'all_challenges' and v_all_challenges > 0 and v_challenges >= v_all_challenges)
  on conflict (user_id, achievement_key) do nothing;
end;
$$;

create or replace function public.award_developer_xp(
  p_user_id uuid,
  p_activity_type text,
  p_activity_key text
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_reward public.developer_xp_rewards%rowtype;
  v_awarded integer;
begin
  select * into v_reward
  from public.developer_xp_rewards
  where activity_type = p_activity_type and enabled;

  if not found or v_reward.xp_amount <= 0 then
    return 0;
  end if;

  insert into public.developer_profiles(user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  insert into public.xp_transactions(
    user_id, activity_type, activity_key, description, xp_amount
  ) values (
    p_user_id, p_activity_type, p_activity_key,
    v_reward.activity_label, v_reward.xp_amount
  )
  on conflict (user_id, activity_type, activity_key) do nothing
  returning xp_amount into v_awarded;

  if v_awarded is null then
    return 0;
  end if;

  update public.developer_profiles
  set total_xp = total_xp + v_awarded,
      updated_at = now()
  where user_id = p_user_id;

  perform public.refresh_developer_achievements(p_user_id);
  return v_awarded;
end;
$$;

create or replace function public.initialize_developer_profile()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.developer_profiles(user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_developer_profile on auth.users;
create trigger on_auth_user_created_developer_profile
  after insert on auth.users
  for each row execute function public.initialize_developer_profile();

insert into public.developer_profiles(user_id)
select id from auth.users
on conflict (user_id) do nothing;

-- Existing valid reports are real history and receive their one-time report reward.
insert into public.xp_transactions(user_id, activity_type, activity_key, description, xp_amount, created_at)
select r.user_id, 'bug_report_submitted', r.id::text,
       reward.activity_label, reward.xp_amount, r.created_at
from public.bug_reports r
join public.developer_xp_rewards reward
  on reward.activity_type = 'bug_report_submitted' and reward.enabled and reward.xp_amount > 0
on conflict (user_id, activity_type, activity_key) do nothing;

update public.developer_profiles p
set total_xp = coalesce(ledger.total_xp, 0),
    updated_at = now()
from (
  select user_id, sum(xp_amount)::bigint as total_xp
  from public.xp_transactions
  group by user_id
) ledger
where p.user_id = ledger.user_id;

update public.developer_profiles p
set total_xp = 0, updated_at = now()
where not exists (
  select 1 from public.xp_transactions t where t.user_id = p.user_id
);

do $$
declare
  v_user_id uuid;
begin
  for v_user_id in select user_id from public.developer_profiles loop
    perform public.refresh_developer_achievements(v_user_id);
  end loop;
end;
$$;

create or replace function public.award_bug_report_xp()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  perform public.award_developer_xp(new.user_id, 'bug_report_submitted', new.id::text);
  return new;
end;
$$;

drop trigger if exists bug_reports_award_developer_xp on public.bug_reports;
create trigger bug_reports_award_developer_xp
  after insert on public.bug_reports
  for each row execute function public.award_bug_report_xp();

create or replace function public.complete_developer_challenge(
  p_challenge_key text,
  p_selected_answer integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_correct_answer smallint;
  v_option_count smallint;
  v_inserted_key text;
  v_xp_awarded integer := 0;
  v_total_xp bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select correct_answer_index, option_count
  into v_correct_answer, v_option_count
  from public.developer_challenges
  where challenge_key = p_challenge_key and active;

  if not found then
    raise exception 'Unknown or inactive coding challenge';
  end if;
  if p_selected_answer is null or p_selected_answer < 0 or p_selected_answer >= v_option_count then
    raise exception 'Invalid answer selection';
  end if;

  if p_selected_answer <> v_correct_answer then
    return jsonb_build_object(
      'correct', false, 'already_completed', false, 'xp_awarded', 0
    );
  end if;

  insert into public.developer_challenge_completions(user_id, challenge_key)
  values (v_user_id, p_challenge_key)
  on conflict (user_id, challenge_key) do nothing
  returning challenge_key into v_inserted_key;

  if v_inserted_key is not null then
    v_xp_awarded := public.award_developer_xp(
      v_user_id, 'challenge_completed', p_challenge_key
    );
  end if;

  select total_xp into v_total_xp
  from public.developer_profiles where user_id = v_user_id;

  return jsonb_build_object(
    'correct', true,
    'already_completed', v_inserted_key is null,
    'xp_awarded', v_xp_awarded,
    'total_xp', coalesce(v_total_xp, 0)
  );
end;
$$;

create or replace function public.complete_developer_learning_topic(p_topic_key text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted_key text;
  v_xp_awarded integer := 0;
  v_total_xp bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if not exists (
    select 1 from public.developer_learning_topics
    where topic_key = p_topic_key and active
  ) then
    raise exception 'Unknown or inactive learning topic';
  end if;

  insert into public.developer_learning_completions(user_id, topic_key)
  values (v_user_id, p_topic_key)
  on conflict (user_id, topic_key) do nothing
  returning topic_key into v_inserted_key;

  if v_inserted_key is not null then
    v_xp_awarded := public.award_developer_xp(
      v_user_id, 'learning_milestone', p_topic_key
    );
  end if;

  select total_xp into v_total_xp
  from public.developer_profiles where user_id = v_user_id;

  return jsonb_build_object(
    'completed', true,
    'already_completed', v_inserted_key is null,
    'xp_awarded', v_xp_awarded,
    'total_xp', coalesce(v_total_xp, 0)
  );
end;
$$;

create or replace function public.get_developer_progression()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.developer_profiles%rowtype;
  v_current_level public.developer_levels%rowtype;
  v_next_level public.developer_levels%rowtype;
  v_level_up jsonb := null;
  v_notifications jsonb := '[]'::jsonb;
  v_achievements jsonb := '[]'::jsonb;
  v_recent_achievements jsonb := '[]'::jsonb;
  v_xp_history jsonb := '[]'::jsonb;
  v_completed_challenge_keys jsonb := '[]'::jsonb;
  v_completed_learning_keys jsonb := '[]'::jsonb;
  v_bug_report_count integer := 0;
  v_challenge_count integer := 0;
  v_learning_count integer := 0;
  v_active_challenges integer := 0;
  v_progress_percent integer := 100;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.developer_profiles(user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;

  perform public.refresh_developer_achievements(v_user_id);

  select * into v_profile
  from public.developer_profiles
  where user_id = v_user_id
  for update;

  select * into v_current_level
  from public.developer_levels
  where min_xp <= v_profile.total_xp
  order by level desc
  limit 1;

  select * into v_next_level
  from public.developer_levels
  where level > v_current_level.level
  order by level
  limit 1;

  if v_current_level.level > v_profile.last_notified_level then
    v_level_up := jsonb_build_object(
      'level', v_current_level.level, 'rank', v_current_level.rank
    );
    update public.developer_profiles
    set last_notified_level = v_current_level.level
    where user_id = v_user_id;
  end if;

  with claimed as (
    update public.developer_user_achievements
    set notified_at = now()
    where user_id = v_user_id and notified_at is null
    returning achievement_key
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', a.achievement_key, 'name', a.name, 'description', a.description, 'icon', a.icon
  )), '[]'::jsonb)
  into v_notifications
  from claimed c
  join public.achievements a using (achievement_key);

  select count(*)::integer into v_bug_report_count
  from public.bug_reports where user_id = v_user_id;

  select count(*)::integer into v_challenge_count
  from public.developer_challenge_completions where user_id = v_user_id;

  select count(*)::integer into v_learning_count
  from public.developer_learning_completions where user_id = v_user_id;

  select count(*)::integer into v_active_challenges
  from public.developer_challenges where active;

  if v_next_level.level is not null then
    v_progress_percent := floor(
      (v_profile.total_xp - v_current_level.min_xp)::numeric * 100
      / (v_next_level.min_xp - v_current_level.min_xp)
    )::integer;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'key', a.achievement_key,
    'name', a.name,
    'description', a.description,
    'icon', a.icon,
    'unlock_condition', a.unlock_condition,
    'unlocked_at', ua.unlocked_at,
    'progress', case a.metric
      when 'bug_reports' then v_bug_report_count
      when 'challenges' then v_challenge_count
      when 'learning_topics' then v_learning_count
      when 'all_challenges' then v_challenge_count
      else 0
    end,
    'threshold', case
      when a.metric = 'all_challenges' then v_active_challenges
      else a.threshold
    end
  ) order by a.sort_order), '[]'::jsonb)
  into v_achievements
  from public.achievements a
  left join public.developer_user_achievements ua
    on ua.achievement_key = a.achievement_key and ua.user_id = v_user_id;

  select coalesce(jsonb_agg(recent.item order by recent.unlocked_at desc), '[]'::jsonb)
  into v_recent_achievements
  from (
    select jsonb_build_object(
      'key', a.achievement_key,
      'name', a.name,
      'description', a.description,
      'icon', a.icon,
      'unlocked_at', ua.unlocked_at
    ) as item, ua.unlocked_at
    from public.developer_user_achievements ua
    join public.achievements a using (achievement_key)
    where ua.user_id = v_user_id
    order by ua.unlocked_at desc
    limit 3
  ) recent;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', recent.id,
    'activity_type', recent.activity_type,
    'activity_key', recent.activity_key,
    'description', recent.description,
    'xp_amount', recent.xp_amount,
    'created_at', recent.created_at
  ) order by recent.created_at desc), '[]'::jsonb)
  into v_xp_history
  from (
    select id, activity_type, activity_key, description, xp_amount, created_at
    from public.xp_transactions
    where user_id = v_user_id
    order by created_at desc
    limit 100
  ) recent;

  select coalesce(jsonb_agg(challenge_key order by challenge_key), '[]'::jsonb)
  into v_completed_challenge_keys
  from public.developer_challenge_completions
  where user_id = v_user_id;

  select coalesce(jsonb_agg(topic_key order by topic_key), '[]'::jsonb)
  into v_completed_learning_keys
  from public.developer_learning_completions
  where user_id = v_user_id;

  return jsonb_build_object(
    'user_id', v_user_id,
    'total_xp', v_profile.total_xp,
    'level', v_current_level.level,
    'rank', v_current_level.rank,
    'next_level', v_next_level.level,
    'next_rank', v_next_level.rank,
    'next_level_xp', v_next_level.min_xp,
    'xp_to_next', case
      when v_next_level.level is null then 0
      else greatest(0, v_next_level.min_xp - v_profile.total_xp)
    end,
    'progress_percent', v_progress_percent,
    'completed_challenges', v_challenge_count,
    'completed_challenge_keys', v_completed_challenge_keys,
    'completed_learning_activities', v_learning_count,
    'completed_learning_keys', v_completed_learning_keys,
    'total_learning_activities', (
      select count(*)::integer from public.developer_learning_topics where active
    ),
    'bug_reports_submitted', v_bug_report_count,
    'successful_code_reviews', null,
    'achievements', v_achievements,
    'recent_achievements', v_recent_achievements,
    'xp_history', v_xp_history,
    'notifications', v_notifications,
    'level_up', v_level_up
  );
end;
$$;

-- Backfill achievements for all existing accounts after the report history is loaded.
do $$
declare
  v_user_id uuid;
begin
  for v_user_id in select user_id from public.developer_profiles loop
    perform public.refresh_developer_achievements(v_user_id);
  end loop;
end;
$$;

revoke all on function public.refresh_developer_achievements(uuid) from public, anon, authenticated;
revoke all on function public.award_developer_xp(uuid, text, text) from public, anon, authenticated;
revoke all on function public.initialize_developer_profile() from public, anon, authenticated;
revoke all on function public.award_bug_report_xp() from public, anon, authenticated;
revoke all on function public.complete_developer_challenge(text, integer) from public, anon;
revoke all on function public.complete_developer_learning_topic(text) from public, anon;
revoke all on function public.get_developer_progression() from public, anon;

grant execute on function public.complete_developer_challenge(text, integer) to authenticated;
grant execute on function public.complete_developer_learning_topic(text) to authenticated;
grant execute on function public.get_developer_progression() to authenticated;
