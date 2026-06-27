-- Migration: 0007_recent_searches
--
-- Purpose:
--   Per-user "recent searches" history for the Sun*Kudos search screen.
--   Stores which sunners a user recently opened from search (max 5 shown),
--   ordered by last search time. Backs the default/inactive search state.
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql.
--   Script is idempotent — safe to run multiple times.

-- ─── recent_searches ──────────────────────────────────────────────────────────
create table if not exists public.recent_searches (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  sunner_id   uuid        not null references public.sunners(id) on delete cascade,
  searched_at timestamptz not null default now(),
  -- one row per (user, sunner); re-searching bumps searched_at via upsert
  unique (user_id, sunner_id)
);

create index if not exists recent_searches_user_time_idx
  on public.recent_searches (user_id, searched_at desc);

alter table public.recent_searches enable row level security;

-- Own-row access only: user_id must match the authenticated user.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'recent_searches' and policyname = 'recent_searches_select'
  ) then
    create policy recent_searches_select on public.recent_searches
      for select to authenticated
      using (user_id = auth.uid());
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'recent_searches' and policyname = 'recent_searches_insert'
  ) then
    create policy recent_searches_insert on public.recent_searches
      for insert to authenticated
      with check (user_id = auth.uid());
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'recent_searches' and policyname = 'recent_searches_update'
  ) then
    create policy recent_searches_update on public.recent_searches
      for update to authenticated
      using (user_id = auth.uid())
      with check (user_id = auth.uid());
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'recent_searches' and policyname = 'recent_searches_delete'
  ) then
    create policy recent_searches_delete on public.recent_searches
      for delete to authenticated
      using (user_id = auth.uid());
  end if;
end $$;
