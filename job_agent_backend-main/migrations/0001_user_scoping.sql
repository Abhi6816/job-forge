-- Forge: scope every row to its owner.
-- Run this once in the Supabase SQL editor (Project → SQL Editor → New query).
--
-- WARNING: this TRUNCATEs user_profile, sessions, jobs, and agent_logs.
-- Anyone who has saved a profile or run a search will lose it. Users will
-- need to re-save their profile and re-run a search after this is applied.
--
-- Before/after:
--   before: any signed-in user can read every row in these tables
--   after:  users only see rows where user_id matches their auth.uid()

-- 1. Wipe legacy data (no user_id yet, so it can't be assigned).
truncate table agent_logs, jobs, sessions, user_profile restart identity;

-- 2. Add user_id columns with a FK to auth.users.
alter table user_profile
  add column user_id uuid references auth.users(id) on delete cascade;
alter table sessions
  add column user_id uuid references auth.users(id) on delete cascade;
alter table jobs
  add column user_id uuid references auth.users(id) on delete cascade;
alter table agent_logs
  add column user_id uuid references auth.users(id) on delete cascade;

-- 3. Enforce that every row has an owner.
alter table user_profile alter column user_id set not null;
alter table sessions    alter column user_id set not null;
alter table jobs        alter column user_id set not null;
alter table agent_logs  alter column user_id set not null;

-- 4. Uniqueness + indexes for the queries we'll run.
alter table user_profile
  add constraint user_profile_user_id_key unique (user_id);
create index sessions_user_id_idx on sessions (user_id, created_at desc);
create index jobs_user_session_idx on jobs (user_id, session_id);
create index agent_logs_user_idx   on agent_logs (user_id, created_at desc);

-- 5. Row Level Security — defense in depth.
-- The backend uses the service-role key, which bypasses RLS. These policies
-- protect data if the anon key is ever wired into the backend by mistake,
-- and they protect data from any client that talks to Supabase directly.
alter table user_profile enable row level security;
alter table sessions    enable row level security;
alter table jobs        enable row level security;
alter table agent_logs  enable row level security;

drop policy if exists "user_profile_owner" on user_profile;
create policy "user_profile_owner" on user_profile
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "sessions_owner" on sessions;
create policy "sessions_owner" on sessions
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "jobs_owner" on jobs;
create policy "jobs_owner" on jobs
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "agent_logs_owner" on agent_logs;
create policy "agent_logs_owner" on agent_logs
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());