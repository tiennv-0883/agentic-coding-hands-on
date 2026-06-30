-- Migration: 0023_reset_login_account
--
-- Purpose:
--   A REPEATABLE "clear + re-seed" for the Google login ngovantien93@gmail.com so
--   the Secret Box gift flow can be played from scratch any time.
--
--   Re-running migration 0022 does NOT reset: its `on conflict do nothing` keeps
--   already-opened boxes and a full sunners.collected_icons, so open_secret_box()
--   sees all 6 icons owned and returns `all_collected` (no fresh icons). A true
--   reset must DELETE the account's boxes + clear collected_icons, then recreate
--   unopened boxes per the rule (floor(hearts / 5)).
--
--   This migration defines `public.reset_login_account()` (full wipe + reseed) and
--   calls it once. To reset again later, just run in the SQL editor / psql:
--       select public.reset_login_account();
--   It is scoped to ngovantien93@gmail.com only (resolved by email inside).
--
--   Thể lệ: 1 Secret Box per 5 ❤️ received → entitled = floor(hearts / 5).
--   Seed hearts = 50 → 10 unopened boxes.
--
-- Apply instructions:
--   `supabase db push` (creates the function + runs it once), or paste into the
--   Supabase SQL editor. Safe to run the function repeatedly.

create or replace function public.reset_login_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid      uuid;
  v_sunner   uuid;
  v_hearts   int;
  v_entitled int;
begin
  -- Resolve the Google login account.
  select id into v_uid
    from auth.users
   where email = 'ngovantien93@gmail.com'
   limit 1;

  if v_uid is null then
    raise notice 'ngovantien93@gmail.com not found — log in once, then re-run reset_login_account()';
    return;
  end if;

  -- Ensure the sunner row exists (trigger 0019 makes it on signup), then fill
  -- in department/role without clobbering trigger-provided values.
  insert into public.sunners (auth_user_id, full_name, role_code, department_id)
  values (v_uid, 'Ngô Văn Tiến', 'SE', '11111111-0000-0000-0000-000000000001')
  on conflict (auth_user_id) where auth_user_id is not null do nothing;

  update public.sunners
     set department_id = coalesce(department_id, '11111111-0000-0000-0000-000000000001'),
         role_code     = coalesce(role_code, 'SE'),
         full_name     = coalesce(nullif(full_name, ''), 'Ngô Văn Tiến')
   where auth_user_id = v_uid;

  select id into v_sunner from public.sunners where auth_user_id = v_uid limit 1;

  -- ── WIPE ──────────────────────────────────────────────────────────────────
  delete from public.secret_boxes where user_id = v_uid;
  -- id is uuid → cast to text for the prefix match (uuid LIKE text is invalid).
  delete from public.kudos where id::text like '4a000000%' or id::text like '4b000000%';

  -- ── RE-SEED kudos: 5 received (hearts 15+10+10+10+5 = 50) ──────────────────
  insert into public.kudos
    (id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
     heart_count, photo_urls, status, created_at)
  values
    ('4a000000-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001', v_sunner, 'IDOL GIỚI TRẺ', 'Cảm ơn bạn rất nhiều!',  false, null, 15, '{}', 'active', now() - interval '6 days'),
    ('4a000000-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000002', v_sunner, 'TEAM PLAYER',   'Hỗ trợ team tuyệt vời.', false, null, 10, '{}', 'active', now() - interval '5 days'),
    ('4a000000-0000-0000-0000-000000000003', '33333333-0000-0000-0000-000000000003', v_sunner, 'MENTOR',        'Cảm ơn đã chỉ dạy.',     false, null, 10, '{}', 'active', now() - interval '4 days'),
    ('4a000000-0000-0000-0000-000000000004', '33333333-0000-0000-0000-000000000004', v_sunner, 'DEDICATED',     'Luôn tận tâm.',          false, null, 10, '{}', 'active', now() - interval '3 days'),
    ('4a000000-0000-0000-0000-000000000005', '33333333-0000-0000-0000-000000000005', v_sunner, 'INSPIRING',     'Truyền cảm hứng.',       false, null,  5, '{}', 'active', now() - interval '2 days')
  on conflict (id) do nothing;

  -- ── RE-SEED kudos: 3 sent ──────────────────────────────────────────────────
  insert into public.kudos
    (id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
     heart_count, photo_urls, status, created_at)
  values
    ('4b000000-0000-0000-0000-000000000001', v_sunner, '33333333-0000-0000-0000-000000000006', 'GREAT WORK', 'Làm rất tốt!',      false, null, 4, '{}', 'active', now() - interval '5 days'),
    ('4b000000-0000-0000-0000-000000000002', v_sunner, '33333333-0000-0000-0000-000000000007', 'THANK YOU',  'Cảm ơn sự hỗ trợ.', false, null, 3, '{}', 'active', now() - interval '3 days'),
    ('4b000000-0000-0000-0000-000000000003', v_sunner, '33333333-0000-0000-0000-000000000008', 'AWESOME',    'Quá tuyệt!',        false, null, 2, '{}', 'active', now() - interval '1 day')
  on conflict (id) do nothing;

  -- ── Entitled boxes = floor(hearts / 5) ─────────────────────────────────────
  select coalesce(sum(heart_count), 0) into v_hearts
    from public.kudos
   where receiver_id = v_sunner and deleted_at is null and status = 'active';

  v_entitled := floor(v_hearts / 5.0)::int;  -- 50 / 5 = 10

  -- Create the entitled number of UNOPENED boxes (opened_at + reward null).
  if v_entitled > 0 then
    insert into public.secret_boxes (user_id, opened_at, created_at)
    select v_uid, null, now() from generate_series(1, v_entitled);
  end if;

  -- ── Reset sunner read-models (fresh icon collection + synced counters) ──────
  update public.sunners
     set collected_icons = '{}',
         kudos_received_count = (
           select count(*) from public.kudos
            where receiver_id = v_sunner and deleted_at is null and status = 'active'),
         unique_sender_count = (
           select count(distinct sender_id) from public.kudos
            where receiver_id = v_sunner and deleted_at is null and status = 'active')
   where id = v_sunner;

  raise notice 'reset ngovantien93@gmail.com: % hearts → % unopened boxes, collected_icons cleared',
    v_hearts, v_entitled;
end;
$$;

-- Run once on apply.
select public.reset_login_account();
