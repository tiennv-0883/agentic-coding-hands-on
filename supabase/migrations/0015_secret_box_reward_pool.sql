-- Migration: 0015_secret_box_reward_pool
--
-- Purpose:
--   Update the open_secret_box() reward pool to the SAA icon/badge names shown
--   in the Standby (reward-reveal) design — matching the Profile icon-collection
--   badges — replacing the placeholder "Khăn …" scarf names from 0014.
--   Everything else (open-oldest, FOR UPDATE lock, returns {reward, remaining})
--   is unchanged.
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql. Idempotent
--   (CREATE OR REPLACE). Writes to secret_boxes remain DEFINER-only.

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

  select id into v_box_id
    from public.secret_boxes
   where user_id = v_uid and opened_at is null
   order by created_at asc
   limit 1
   for update;

  if v_box_id is null then
    return jsonb_build_object('reward', null, 'remaining', 0);
  end if;

  v_reward := v_pool[1 + floor(random() * array_length(v_pool, 1))::int];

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
