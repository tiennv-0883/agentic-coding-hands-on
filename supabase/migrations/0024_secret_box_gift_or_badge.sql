-- Migration: 0024_secret_box_gift_or_badge
--
-- Purpose:
--   Make the open-box reward model coherent with the reveal UI: each open is a
--   10-way roll with a BADGE:GIFT ratio of 3:7.
--     • Gift (rolls 4–10, ~70%): the box opens but NO icon is awarded → the
--       Profile icon collection is unchanged.
--     • Badge (rolls 1–3, ~30%): award a not-yet-owned badge (no duplicates,
--       per the rules) and add it to sunners.collected_icons → the Profile
--       collection updates. If all 6 badges are already collected, the badge
--       slot falls back to a gift.
--
--   Previously open_secret_box() ALWAYS awarded a badge, so the collection grew
--   on every open even when the reveal showed a physical gift. This makes the
--   server authoritative: it returns the prize kind, and only a badge persists.
--
--   Return jsonb: { kind: 'gift' | 'badge' | null, reward: text|null, remaining: int }
--   (reward is the badge name only when kind = 'badge'; null for gifts / no box).
--
-- Apply instructions:
--   `supabase db push` / SQL editor. Idempotent (create or replace).

create or replace function public.open_secret_box()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid       uuid;
  v_box_id    uuid;
  v_remaining int;
  v_owned     text[];
  v_available text[];
  v_badge     text;
  v_roll      int;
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

  -- Serialise opens for this user (see 0017 for the FOR UPDATE rationale).
  perform 1 from public.secret_boxes where user_id = v_uid for update;

  select id into v_box_id
    from public.secret_boxes
   where user_id = v_uid and opened_at is null
   order by created_at asc
   limit 1
   for update;

  if v_box_id is null then
    return jsonb_build_object('kind', null, 'reward', null, 'remaining', 0);
  end if;

  -- 10-way roll, badge:gift = 3:7. 1..3 → badge slot, 4..10 → gift.
  v_roll := 1 + floor(random() * 10)::int;  -- 1..10

  -- Badges already owned + those still available (not-owned).
  select coalesce(array_agg(distinct reward), array[]::text[]) into v_owned
    from public.secret_boxes
   where user_id = v_uid and reward is not null;
  select coalesce(array_agg(p), array[]::text[]) into v_available
    from unnest(v_pool) as p
   where p <> all (v_owned);

  -- GIFT outcome (rolls 4–10), or badge slot with nothing left to award.
  if v_roll > 3 or array_length(v_available, 1) is null then
    update public.secret_boxes
       set opened_at = now(), reward = null  -- gifts award no icon
     where id = v_box_id;

    select count(*) into v_remaining
      from public.secret_boxes
     where user_id = v_uid and opened_at is null;

    return jsonb_build_object('kind', 'gift', 'reward', null, 'remaining', v_remaining);
  end if;

  -- BADGE outcome (rolls 1–3, with at least one not-owned badge).
  v_badge := v_available[1 + floor(random() * array_length(v_available, 1))::int];

  update public.secret_boxes
     set opened_at = now(), reward = v_badge
   where id = v_box_id;

  select count(*) into v_remaining
    from public.secret_boxes
   where user_id = v_uid and opened_at is null;

  -- Persist the badge into the Profile icon-collection read-model.
  update public.sunners
     set collected_icons = v_owned || array[v_badge]
   where auth_user_id = v_uid;

  return jsonb_build_object('kind', 'badge', 'reward', v_badge, 'remaining', v_remaining);
end;
$$;

grant execute on function public.open_secret_box() to authenticated;
