-- Migration: 0022_secret_box_login_account
--
-- Purpose:
--   Seed COMPLETE, RULE-CORRECT demo data for the real Google login
--   ngovantien93@gmail.com (the existing 0004/0017/0021 seeds only target
--   ngo.van.tien@sun-asterisk.com, so this account had no kudos, no hearts, and
--   no secret boxes → the "Mở Secret Box" CTA stayed dimmed).
--
--   Thể lệ (rules, translations.ts): "Cứ mỗi 5 lượt ❤️ → mở 1 Secret Box".
--   So the number of boxes must DERIVE from hearts received, not be arbitrary:
--       entitled boxes = floor(total_hearts_received / 5)
--
--   What this seeds for the account:
--     • a sunner row with department + role (profile header),
--     • 5 RECEIVED kudos (hearts sum = 50) and 3 SENT kudos,
--     • denormalized kudos_received_count / unique_sender_count kept in sync,
--     • UNOPENED secret boxes topped up to floor(hearts/5) = 10 → CTA lit.
--
--   RE-RUNNABLE: kudos use fixed ids (on conflict do nothing) so hearts stay
--   stable; boxes are topped up by shortfall to the entitlement each run, so
--   every `supabase db reset` / re-apply restores the lit state (even after the
--   user opens every box in-app).
--
-- Apply instructions:
--   Run via `supabase db push` / `supabase db reset` / SQL editor. Safe to repeat.
--   The account must have logged in once (so its auth.users row exists).

do $$
declare
  v_uid       uuid;
  v_sunner    uuid;
  v_hearts    int;
  v_entitled  int;
  v_unopened  int;
  v_shortfall int;
begin
  -- Resolve the Google login account.
  select id into v_uid
    from auth.users
   where email = 'ngovantien93@gmail.com'
   limit 1;

  if v_uid is null then
    raise notice 'ngovantien93@gmail.com not found — log in once, then re-run the seed';
    return;
  end if;

  -- Ensure a sunner row (trigger 0019 normally makes it); then fill in
  -- department/role/name without clobbering values the trigger already set.
  insert into public.sunners (auth_user_id, full_name, role_code, department_id)
  values (v_uid, 'Ngô Văn Tiến', 'SE', '11111111-0000-0000-0000-000000000001')
  on conflict (auth_user_id) where auth_user_id is not null do nothing;

  update public.sunners
     set department_id = coalesce(department_id, '11111111-0000-0000-0000-000000000001'),
         role_code     = coalesce(role_code, 'SE'),
         full_name     = coalesce(nullif(full_name, ''), 'Ngô Văn Tiến')
   where auth_user_id = v_uid;

  select id into v_sunner from public.sunners where auth_user_id = v_uid limit 1;

  -- ── 5 RECEIVED kudos (hearts: 15+10+10+10+5 = 50) ─────────────────────────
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

  -- ── 3 SENT kudos ─────────────────────────────────────────────────────────
  insert into public.kudos
    (id, sender_id, receiver_id, title, body, is_anonymous, anonymous_nickname,
     heart_count, photo_urls, status, created_at)
  values
    ('4b000000-0000-0000-0000-000000000001', v_sunner, '33333333-0000-0000-0000-000000000006', 'GREAT WORK', 'Làm rất tốt!',      false, null, 4, '{}', 'active', now() - interval '5 days'),
    ('4b000000-0000-0000-0000-000000000002', v_sunner, '33333333-0000-0000-0000-000000000007', 'THANK YOU',  'Cảm ơn sự hỗ trợ.', false, null, 3, '{}', 'active', now() - interval '3 days'),
    ('4b000000-0000-0000-0000-000000000003', v_sunner, '33333333-0000-0000-0000-000000000008', 'AWESOME',    'Quá tuyệt!',        false, null, 2, '{}', 'active', now() - interval '1 day')
  on conflict (id) do nothing;

  -- Total hearts RECEIVED (live, active, not deleted) — drives box entitlement.
  select coalesce(sum(heart_count), 0) into v_hearts
    from public.kudos
   where receiver_id = v_sunner and deleted_at is null and status = 'active';

  -- Keep denormalized counters in sync (Hero badge + Spotlight read these).
  update public.sunners
     set kudos_received_count = (
           select count(*) from public.kudos
            where receiver_id = v_sunner and deleted_at is null and status = 'active'),
         unique_sender_count = (
           select count(distinct sender_id) from public.kudos
            where receiver_id = v_sunner and deleted_at is null and status = 'active')
   where id = v_sunner;

  -- ── Thể lệ: entitled boxes = floor(hearts / 5) ────────────────────────────
  v_entitled := floor(v_hearts / 5.0)::int;  -- 50 / 5 = 10

  select count(*) into v_unopened
    from public.secret_boxes
   where user_id = v_uid and opened_at is null;

  -- Top up UNOPENED boxes to the entitlement so the CTA lights up and the count
  -- matches the rule. Fresh random UUIDs → safe to re-run (restores lit state
  -- even after the user opened every box in-app).
  v_shortfall := greatest(0, v_entitled - v_unopened);

  if v_shortfall > 0 then
    insert into public.secret_boxes (user_id, opened_at, created_at)
    select v_uid, null, now() from generate_series(1, v_shortfall);
  end if;

  -- Keep the collected-icons read-model consistent with opened rewards (0021).
  update public.sunners
     set collected_icons = coalesce(
       (select array_agg(distinct reward) from public.secret_boxes
         where user_id = v_uid and reward is not null), '{}')
   where auth_user_id = v_uid;

  raise notice 'seeded ngovantien93@gmail.com: % hearts → % entitled boxes, % unopened now',
    v_hearts, v_entitled, greatest(v_entitled, v_unopened);
end $$;
