-- Migration: 0014_secret_box_open
--
-- Purpose:
--   Support opening a secret box: add a `reward` column and an atomic
--   open_secret_box() RPC that opens the current user's oldest unopened box,
--   assigns a random reward from the SAA reward pool, and returns the reward +
--   remaining unopened count. SECURITY DEFINER so it can write the row while
--   only ever touching the caller's own boxes (scoped by auth.uid()).
--
-- Apply instructions:
--   Run via `supabase db push` or the Supabase SQL editor / psql. Idempotent.

-- Note: writes to secret_boxes are intentionally DEFINER-only via open_secret_box().
-- No direct UPDATE/INSERT RLS policy is granted to `authenticated` — clients must
-- go through the RPC (which scopes to auth.uid()), so direct table writes stay blocked.
alter table public.secret_boxes add column if not exists reward text;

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
    'Khăn Root Further',
    'Khăn Revival',
    'Khăn Touch of Light',
    'Khăn Stay Gold',
    'Khăn Flow to Horizon',
    'Khăn Beyond the Boundary'
  ];
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  -- Oldest unopened box for this user (lock to avoid double-open races)
  select id into v_box_id
    from public.secret_boxes
   where user_id = v_uid and opened_at is null
   order by created_at asc
   limit 1
   for update;

  if v_box_id is null then
    -- Nothing to open
    return jsonb_build_object('reward', null, 'remaining', 0);
  end if;

  -- Pick a random reward from the pool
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
