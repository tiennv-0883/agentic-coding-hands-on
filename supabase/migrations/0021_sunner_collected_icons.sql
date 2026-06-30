-- Migration: 0021_sunner_collected_icons
--
-- Purpose:
--   The Profile icon-collection (own + other profile) must show the achievement
--   badges a sunner has actually EARNED by opening Secret Boxes — not a static
--   set. The earned set = distinct non-null `reward` values on that sunner's
--   opened secret_boxes (pool from 0017: the 6 SAA icon names).
--
--   Problem with reading it live per-sunner:
--     • secret_boxes.user_id → auth.users, and RLS scopes SELECT to auth.uid(),
--       so a client cannot read ANOTHER sunner's boxes.
--     • Directory sunners (seed rows, auth_user_id IS NULL) can never own boxes.
--   So we expose the earned set as a read-model column on the (publicly readable)
--   sunners table: `collected_icons text[]`.
--
--   Maintenance:
--     • open_secret_box() now re-syncs the caller's sunners.collected_icons from
--       their secret_boxes rewards on every open (dedup logic unchanged).
--     • Backfill existing auth-linked sunners from their current box rewards.
--     • Seed FAKE data so profiles have badges to show:
--         - test account: open 3 of its unopened boxes with 3 distinct icons
--           (own profile shows 3 collected + still has boxes left to open),
--         - directory sunners: set collected_icons directly (full / partial sets).
--
-- Apply instructions:
--   Run via `supabase db push` or the SQL editor / psql. Idempotent.

-- ─── 1. Read-model column ────────────────────────────────────────────────────
alter table public.sunners
  add column if not exists collected_icons text[] not null default '{}';

-- ─── 2. open_secret_box(): keep collected_icons in sync ──────────────────────
-- Same no-duplicate behaviour as 0017; additionally re-derives the caller's
-- sunners.collected_icons from their secret_boxes rewards after opening.
create or replace function public.open_secret_box()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid       uuid;
  v_box_id    uuid;
  v_reward    text;
  v_remaining int;
  v_owned     text[];
  v_available text[];
  v_pool      text[] := array[
    'Touch of Light',
    'Revival',
    'Stay Gold',
    'Flow to Horizon',
    'Beyond the Boundary',
    'Root Further'
  ];
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- Serialise all opens for this user (see 0017 for the FOR UPDATE rationale).
  perform 1 from public.secret_boxes where user_id = v_uid for update;

  select id into v_box_id
    from public.secret_boxes
   where user_id = v_uid and opened_at is null
   order by created_at asc
   limit 1
   for update;

  if v_box_id is null then
    return jsonb_build_object('reward', null, 'remaining', 0);
  end if;

  select coalesce(array_agg(distinct reward), array[]::text[]) into v_owned
    from public.secret_boxes
   where user_id = v_uid and reward is not null;

  select coalesce(array_agg(p), array[]::text[]) into v_available
    from unnest(v_pool) as p
   where p <> all (v_owned);

  if array_length(v_available, 1) is null then
    update public.secret_boxes
       set opened_at = now(), reward = null
     where id = v_box_id;

    select count(*) into v_remaining
      from public.secret_boxes
     where user_id = v_uid and opened_at is null;

    -- Re-sync read-model (no change, but keeps it authoritative).
    update public.sunners
       set collected_icons = v_owned
     where auth_user_id = v_uid;

    return jsonb_build_object('reward', null, 'remaining', v_remaining, 'all_collected', true);
  end if;

  v_reward := v_available[1 + floor(random() * array_length(v_available, 1))::int];

  update public.secret_boxes
     set opened_at = now(), reward = v_reward
   where id = v_box_id;

  select count(*) into v_remaining
    from public.secret_boxes
   where user_id = v_uid and opened_at is null;

  -- Re-sync the caller's collected_icons read-model from their box rewards.
  update public.sunners
     set collected_icons = v_owned || array[v_reward]
   where auth_user_id = v_uid;

  return jsonb_build_object('reward', v_reward, 'remaining', v_remaining);
end;
$$;

grant execute on function public.open_secret_box() to authenticated;

-- ─── 3. Backfill auth-linked sunners from existing box rewards ───────────────
update public.sunners s
   set collected_icons = coalesce(b.icons, '{}')
  from (
    select user_id, array_agg(distinct reward) as icons
      from public.secret_boxes
     where reward is not null
     group by user_id
  ) b
 where s.auth_user_id = b.user_id;

-- ─── 4a. Seed: open 3 boxes for the test account (own-profile badges) ────────
-- Marks the 3 oldest unopened boxes opened with 3 distinct icons, then syncs
-- the read-model. Leaves the remaining boxes openable in-app.
do $$
declare
  v_uid   uuid;
  v_ids   uuid[];
  v_icons text[] := array['Revival', 'Stay Gold', 'Beyond the Boundary'];
  i       int;
begin
  select id into v_uid
    from auth.users
   where email = 'ngo.van.tien@sun-asterisk.com'
   limit 1;

  if v_uid is null then
    raise notice 'test user not found — skipping collected-icon seed';
    return;
  end if;

  -- Only seed if the user has not collected anything yet (idempotent-ish).
  if exists (
    select 1 from public.secret_boxes
     where user_id = v_uid and reward is not null
  ) then
    raise notice 'test user already has opened boxes — skipping open seed';
  else
    select array_agg(id order by created_at asc) into v_ids
      from (
        select id, created_at
          from public.secret_boxes
         where user_id = v_uid and opened_at is null
         order by created_at asc
         limit 3
      ) t;

    if v_ids is not null then
      for i in 1 .. array_length(v_ids, 1) loop
        update public.secret_boxes
           set opened_at = now() - (i || ' hours')::interval,
               reward = v_icons[i]
         where id = v_ids[i];
      end loop;
    end if;
  end if;

  -- Sync read-model from whatever rewards now exist.
  update public.sunners
     set collected_icons = coalesce(
       (select array_agg(distinct reward)
          from public.secret_boxes
         where user_id = v_uid and reward is not null),
       '{}'
     )
   where auth_user_id = v_uid;
end $$;

-- ─── 4b. Seed: fake collected_icons for directory sunners (other profiles) ───
-- Directory sunners have no auth user / boxes, so set the read-model directly.
-- Full set for the most-decorated, partial for others.
update public.sunners set collected_icons = array[
  'Revival', 'Touch of Light', 'Stay Gold',
  'Flow to Horizon', 'Beyond the Boundary', 'Root Further'
] where id in (
  '33333333-0000-0000-0000-000000000001',
  '33333333-0000-0000-0000-000000000002'
);

update public.sunners set collected_icons = array[
  'Revival', 'Stay Gold', 'Flow to Horizon', 'Root Further'
] where id = '33333333-0000-0000-0000-000000000003';

update public.sunners set collected_icons = array[
  'Touch of Light', 'Beyond the Boundary'
] where id in (
  '33333333-0000-0000-0000-000000000004',
  '33333333-0000-0000-0000-000000000005',
  '33333333-0000-0000-0000-000000000006'
);

update public.sunners set collected_icons = array['Stay Gold']
 where id in (
  '33333333-0000-0000-0000-000000000007',
  '33333333-0000-0000-0000-000000000008'
);
