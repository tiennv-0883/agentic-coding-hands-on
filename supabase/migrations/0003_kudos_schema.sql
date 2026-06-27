-- Migration: 0003_kudos_schema.sql
-- Purpose:   Create tables for the Sun*Kudos feature (departments, hashtags, sunners,
--            kudos, kudo_hashtags, kudo_hearts, gift_recipients, secret_boxes, app_config)
--            plus RLS policies and the toggle_heart RPC.
-- Apply:     After 0002_home_seed.sql. Paste into Supabase Dashboard → SQL Editor → Run
--            (or `supabase db push`).
-- Idempotent: yes — all DDL uses `if not exists`; RLS policies guarded by pg_policies check.

-- ─── departments ─────────────────────────────────────────────────────────────
create table if not exists public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null
);

-- ─── hashtags ─────────────────────────────────────────────────────────────────
create table if not exists public.hashtags (
  id  uuid primary key default gen_random_uuid(),
  tag text not null unique
);

-- ─── sunners ──────────────────────────────────────────────────────────────────
-- Directory table: not every sunner has a Supabase auth account.
-- auth_user_id is nullable so seed rows can exist without a matching auth.users row.
create table if not exists public.sunners (
  id                   uuid primary key default gen_random_uuid(),
  auth_user_id         uuid references auth.users(id) on delete set null,
  full_name            text not null,
  role_code            text,
  department_id        uuid references public.departments(id) on delete set null,
  avatar_url           text,
  kudos_received_count int  not null default 0
);

create unique index if not exists sunners_auth_user_id_idx
  on public.sunners (auth_user_id)
  where auth_user_id is not null;

-- ─── kudos ────────────────────────────────────────────────────────────────────
create table if not exists public.kudos (
  id                 uuid        primary key default gen_random_uuid(),
  sender_id          uuid        not null references public.sunners(id) on delete cascade,
  receiver_id        uuid        not null references public.sunners(id) on delete cascade,
  title              text        not null,
  body               text,
  is_anonymous       bool        not null default false,
  anonymous_nickname text,
  heart_count        int         not null default 0,
  photo_urls         text[]      not null default '{}',
  status             text        not null default 'active',
  created_at         timestamptz not null default now(),
  deleted_at         timestamptz
);

-- ─── kudo_hashtags ────────────────────────────────────────────────────────────
create table if not exists public.kudo_hashtags (
  kudo_id    uuid not null references public.kudos(id) on delete cascade,
  hashtag_id uuid not null references public.hashtags(id) on delete cascade,
  primary key (kudo_id, hashtag_id)
);

-- ─── kudo_hearts ──────────────────────────────────────────────────────────────
create table if not exists public.kudo_hearts (
  id         uuid        primary key default gen_random_uuid(),
  kudo_id    uuid        not null references public.kudos(id) on delete cascade,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  -- weight stores the multiplier active at like-time so unlike is always symmetric
  weight     smallint    not null default 1,
  created_at timestamptz not null default now(),
  unique (kudo_id, user_id)
);

-- ─── gift_recipients ──────────────────────────────────────────────────────────
create table if not exists public.gift_recipients (
  id         uuid        primary key default gen_random_uuid(),
  sunner_id  uuid        not null references public.sunners(id) on delete cascade,
  gift_label text        not null,
  created_at timestamptz not null default now()
);

-- ─── secret_boxes ─────────────────────────────────────────────────────────────
create table if not exists public.secret_boxes (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null references auth.users(id) on delete cascade,
  opened_at  timestamptz,
  created_at timestamptz not null default now()
);

-- ─── app_config ───────────────────────────────────────────────────────────────
create table if not exists public.app_config (
  key   text  primary key,
  value jsonb not null
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
-- Top-5 kudos carousel: highest heart_count first.
create index if not exists kudos_heart_count_desc_idx
  on public.kudos (heart_count desc);

-- Personal-stats queries filter by sender/receiver.
create index if not exists kudos_sender_idx
  on public.kudos (sender_id);

create index if not exists kudos_receiver_idx
  on public.kudos (receiver_id);

-- Feed: recent active kudos.
create index if not exists kudos_feed_idx
  on public.kudos (created_at desc)
  where deleted_at is null;

-- Hashtag → kudos lookup.
create index if not exists kudo_hashtags_hashtag_id_idx
  on public.kudo_hashtags (hashtag_id);

-- Gift recipients list (most recent first).
create index if not exists gift_recipients_created_at_idx
  on public.gift_recipients (created_at desc);

-- Secret boxes per user.
create index if not exists secret_boxes_user_id_idx
  on public.secret_boxes (user_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table public.departments    enable row level security;
alter table public.hashtags       enable row level security;
alter table public.sunners        enable row level security;
alter table public.kudos          enable row level security;
alter table public.kudo_hashtags  enable row level security;
alter table public.kudo_hearts    enable row level security;
alter table public.gift_recipients enable row level security;
alter table public.secret_boxes   enable row level security;
alter table public.app_config     enable row level security;

-- departments: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'departments' and policyname = 'departments_read'
  ) then
    create policy departments_read on public.departments
      for select to authenticated using (true);
  end if;
end $$;

-- hashtags: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'hashtags' and policyname = 'hashtags_read'
  ) then
    create policy hashtags_read on public.hashtags
      for select to authenticated using (true);
  end if;
end $$;

-- sunners: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'sunners' and policyname = 'sunners_read'
  ) then
    create policy sunners_read on public.sunners
      for select to authenticated using (true);
  end if;
end $$;

-- kudos: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'kudos' and policyname = 'kudos_read'
  ) then
    create policy kudos_read on public.kudos
      for select to authenticated using (true);
  end if;
end $$;

-- kudo_hashtags: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'kudo_hashtags' and policyname = 'kudo_hashtags_read'
  ) then
    create policy kudo_hashtags_read on public.kudo_hashtags
      for select to authenticated using (true);
  end if;
end $$;

-- kudo_hearts: users see/manage only their own rows
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'kudo_hearts' and policyname = 'kudo_hearts_select'
  ) then
    create policy kudo_hearts_select on public.kudo_hearts
      for select to authenticated using (user_id = auth.uid());
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'kudo_hearts' and policyname = 'kudo_hearts_insert'
  ) then
    create policy kudo_hearts_insert on public.kudo_hearts
      for insert to authenticated with check (user_id = auth.uid());
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'kudo_hearts' and policyname = 'kudo_hearts_delete'
  ) then
    create policy kudo_hearts_delete on public.kudo_hearts
      for delete to authenticated using (user_id = auth.uid());
  end if;
end $$;

-- gift_recipients: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'gift_recipients' and policyname = 'gift_recipients_read'
  ) then
    create policy gift_recipients_read on public.gift_recipients
      for select to authenticated using (true);
  end if;
end $$;

-- secret_boxes: users see only their own boxes
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'secret_boxes' and policyname = 'secret_boxes_select'
  ) then
    create policy secret_boxes_select on public.secret_boxes
      for select to authenticated using (user_id = auth.uid());
  end if;
end $$;

-- app_config: authenticated read
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'app_config' and policyname = 'app_config_read'
  ) then
    create policy app_config_read on public.app_config
      for select to authenticated using (true);
  end if;
end $$;

-- ─── toggle_heart RPC ─────────────────────────────────────────────────────────
-- Atomically toggles a heart on a kudo for the calling authenticated user.
-- Returns jsonb: { "liked": bool, "heart_count": int }
-- Raises if the calling user is the kudo sender (cannot like own kudo).
-- Multiplier: reads heart_multiplier from app_config when special_day_active = true.
create or replace function public.toggle_heart(p_kudo_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid               uuid;
  v_sunner_id         uuid;
  v_kudo_sender_id    uuid;
  v_special_day       bool;
  v_multiplier        int;
  v_existing_weight   smallint;
  v_liked             bool;
  v_new_heart_count   int;
begin
  -- Resolve calling user
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- Resolve sunner for this auth user (may be null if not in directory)
  select id into v_sunner_id
    from public.sunners
   where auth_user_id = v_uid
   limit 1;

  -- Fetch kudo sender
  select sender_id into v_kudo_sender_id
    from public.kudos
   where id = p_kudo_id;

  if not found then
    raise exception 'Kudo not found: %', p_kudo_id;
  end if;

  -- Guard: cannot like own kudo
  if v_sunner_id is not null and v_kudo_sender_id = v_sunner_id then
    raise exception 'Cannot like your own kudo';
  end if;

  -- Read config: special_day_active + heart_multiplier
  select (value)::bool into v_special_day
    from public.app_config
   where key = 'special_day_active';
  v_special_day := coalesce(v_special_day, false);

  v_multiplier := 1;
  if v_special_day then
    select (value)::int into v_multiplier
      from public.app_config
     where key = 'heart_multiplier';
    v_multiplier := coalesce(v_multiplier, 1);
  end if;

  -- Toggle: delete if exists, insert if not
  if exists (
    select 1 from public.kudo_hearts
     where kudo_id = p_kudo_id and user_id = v_uid
  ) then
    -- Unlike: read the stored weight so unlike is always symmetric to the like,
    -- regardless of whether heart_multiplier changed since like-time.
    select weight into v_existing_weight
      from public.kudo_hearts
     where kudo_id = p_kudo_id and user_id = v_uid;

    delete from public.kudo_hearts
     where kudo_id = p_kudo_id and user_id = v_uid;

    update public.kudos
       set heart_count = greatest(0, heart_count - v_existing_weight)
     where id = p_kudo_id
    returning heart_count into v_new_heart_count;

    v_liked := false;
  else
    -- Like: store the current multiplier in the row so future unlike can use it.
    insert into public.kudo_hearts (kudo_id, user_id, weight)
    values (p_kudo_id, v_uid, v_multiplier);

    update public.kudos
       set heart_count = heart_count + v_multiplier
     where id = p_kudo_id
    returning heart_count into v_new_heart_count;

    v_liked := true;
  end if;

  return jsonb_build_object(
    'liked',       v_liked,
    'heart_count', v_new_heart_count
  );
end;
$$;

grant execute on function public.toggle_heart(uuid) to authenticated;
