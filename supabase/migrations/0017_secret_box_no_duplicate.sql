-- Migration: 0017_secret_box_no_duplicate
--
-- Purpose:
--   The "Thể lệ" (rules) screen states: opening a Secret Box must NOT award a
--   duplicate icon — each open yields an icon the user does not yet own, and once
--   all 6 are collected a box opens with no new icon ("đủ 6 icon → quà bí ẩn").
--   The previous open_secret_box() picked a uniformly-random reward and could
--   repeat. Rewrite it to draw from the pool MINUS the icons already collected.
--
--   Also seed 4 additional unopened boxes for the test account so the current
--   user can open and collect the full set of 6 icons end-to-end.
--
-- Apply instructions:
--   Run via `supabase db push` or the SQL editor / psql. Idempotent
--   (CREATE OR REPLACE + on conflict do nothing). Writes stay DEFINER-only.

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

  -- Serialise all opens for this user: lock every one of their box rows so a
  -- concurrent open blocks until this txn commits and sees the new reward.
  -- (FOR UPDATE cannot be combined with the array_agg read below, so we take
  -- the per-user row lock here instead.)
  perform 1 from public.secret_boxes where user_id = v_uid for update;

  -- Oldest unopened box for this user.
  select id into v_box_id
    from public.secret_boxes
   where user_id = v_uid and opened_at is null
   order by created_at asc
   limit 1
   for update;

  if v_box_id is null then
    return jsonb_build_object('reward', null, 'remaining', 0);
  end if;

  -- Icons already collected = distinct non-null rewards on this user's boxes.
  select coalesce(array_agg(distinct reward), array[]::text[]) into v_owned
    from public.secret_boxes
   where user_id = v_uid and reward is not null;

  -- Available = pool minus owned (no duplicates).
  select coalesce(array_agg(p), array[]::text[]) into v_available
    from unnest(v_pool) as p
   where p <> all (v_owned);

  if array_length(v_available, 1) is null then
    -- All 6 collected: open the box but award no new icon.
    update public.secret_boxes
       set opened_at = now(), reward = null
     where id = v_box_id;

    select count(*) into v_remaining
      from public.secret_boxes
     where user_id = v_uid and opened_at is null;

    return jsonb_build_object('reward', null, 'remaining', v_remaining, 'all_collected', true);
  end if;

  -- Random pick among the not-yet-owned icons.
  v_reward := v_available[1 + floor(random() * array_length(v_available, 1))::int];

  update public.secret_boxes
     set opened_at = now(), reward = v_reward
   where id = v_box_id;

  select count(*) into v_remaining
    from public.secret_boxes
   where user_id = v_uid and opened_at is null;

  return jsonb_build_object('reward', v_reward, 'remaining', v_remaining);
end;
$$;

grant execute on function public.open_secret_box() to authenticated;

-- ─── Seed: 4 more unopened boxes for the test account ────────────────────────
-- Brings the test user to 6 unopened boxes total (#5,#6 from 0004 + #7-#10 here),
-- enough to open and collect all 6 distinct icons.
do $$
declare
  v_uid uuid;
begin
  select id into v_uid
    from auth.users
   where email = 'ngo.van.tien@sun-asterisk.com'
   limit 1;

  if v_uid is null then
    raise notice 'test user not found — skipping extra secret_box seed';
    return;
  end if;

  insert into public.secret_boxes (id, user_id, opened_at, created_at)
  values
    ('66666666-0000-0000-0000-000000000007', v_uid, null, now() - interval '12 hours'),
    ('66666666-0000-0000-0000-000000000008', v_uid, null, now() - interval '10 hours'),
    ('66666666-0000-0000-0000-000000000009', v_uid, null, now() - interval '8 hours'),
    ('66666666-0000-0000-0000-000000000010', v_uid, null, now() - interval '6 hours')
  on conflict (id) do nothing;
end $$;
