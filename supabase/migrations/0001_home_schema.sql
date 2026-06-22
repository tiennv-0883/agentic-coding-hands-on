-- Migration: 0001_home_schema.sql
-- Purpose:   Create tables for the Home screen data layer (awards, feature_flags, notifications).
-- Apply:     Paste into Supabase Dashboard → SQL Editor → Run (or `supabase db push`).
-- Idempotent: yes — all statements use `if not exists` / `if not exists` guards.

-- ─── awards ─────────────────────────────────────────────────────────────────
create table if not exists public.awards (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  image_key   text,                         -- maps to bundled RN asset key (e.g. 'top_talent')
  description text,
  sort_order  int         not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists awards_sort_idx on public.awards (sort_order);

-- ─── feature_flags ──────────────────────────────────────────────────────────
create table if not exists public.feature_flags (
  key     text    primary key,
  enabled boolean not null default false
);

-- ─── notifications ──────────────────────────────────────────────────────────
create table if not exists public.notifications (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  title      text        not null,
  body       text,
  read_at    timestamptz,                   -- null = unread
  created_at timestamptz not null default now()
);

-- Partial index accelerates unread-count query (WHERE read_at IS NULL).
create index if not exists notifications_user_unread_idx
  on public.notifications (user_id) where read_at is null;

-- ─── Row Level Security ──────────────────────────────────────────────────────
alter table public.awards          enable row level security;
alter table public.feature_flags   enable row level security;
alter table public.notifications   enable row level security;

-- awards: any authenticated user may read all rows (SELECT only; no write policy).
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'awards' and policyname = 'awards_read'
  ) then
    create policy awards_read on public.awards
      for select to authenticated using (true);
  end if;
end $$;

-- feature_flags: any authenticated user may read (SELECT only).
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'feature_flags' and policyname = 'flags_read'
  ) then
    create policy flags_read on public.feature_flags
      for select to authenticated using (true);
  end if;
end $$;

-- notifications: each user sees only their own rows.
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'notifications' and policyname = 'notif_read'
  ) then
    create policy notif_read on public.notifications
      for select to authenticated using (user_id = auth.uid());
  end if;
end $$;
