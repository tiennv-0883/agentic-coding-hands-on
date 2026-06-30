-- Migration: 0025_seed_notifications_login_account
--
-- Purpose:
--   Seed demo notifications for the REAL Google login ngovantien93@gmail.com so
--   the [iOS] Notifications screen (screenId _b68CBWKl5) has content. The 0018
--   seed only targets ngo.van.tien@sun-asterisk.com, so this account's list was
--   empty (showed "Chưa có thông báo nào").
--
--   Covers all 7 notification kinds (CHECK constraint, migration 0018), with a
--   mix of read/unread and spread-out timestamps. target_id values point at this
--   account's own seeded kudos (4a… received / 4b… sent, from migration 0022) so
--   tapping a kudos/heart/content-hidden notification opens a real entity.
--   params carry the i18n template variables ({name}/{count}/{level}/{gift}).
--
-- RE-RUNNABLE: fixed ids + `on conflict (id) do nothing`. Safe to repeat via
--   `supabase db push` / `supabase db reset` / SQL editor.
--   The account must have logged in once (so its auth.users row exists), and
--   migration 0022 should have run (so the referenced kudos exist).

do $$
declare
  v_uid uuid;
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

  -- One+ notification per type. title is unused by the UI (message is rendered
  -- from the per-type i18n template + params), so keep it ''.
  insert into public.notifications
    (id, user_id, type, title, target_id, params, read_at, created_at)
  values
    -- kudos_received (×2) → open the received kudo on tap; name = sender.
    ('78000000-0000-0000-0000-000000000001', v_uid, 'kudos_received', '',
      '4a000000-0000-0000-0000-000000000001',
      '{"name":"Nguyễn Minh Anh"}'::jsonb, null, now() - interval '12 minutes'),
    ('78000000-0000-0000-0000-000000000002', v_uid, 'kudos_received', '',
      '4a000000-0000-0000-0000-000000000003',
      '{"name":"Trần Quốc Bảo"}'::jsonb, null, now() - interval '3 hours'),

    -- heart_received → open the SENT kudo that got a heart; name = receiver.
    ('78000000-0000-0000-0000-000000000003', v_uid, 'heart_received', '',
      '4b000000-0000-0000-0000-000000000001',
      '{"name":"Lê Thu Hà"}'::jsonb, null, now() - interval '6 hours'),

    -- secret_box → CTA to open a box (account has unopened boxes from 0022).
    ('78000000-0000-0000-0000-000000000004', v_uid, 'secret_box', '',
      null, '{}'::jsonb, null, now() - interval '1 day'),

    -- level_up → 5 received kudos → Rising Hero (read).
    ('78000000-0000-0000-0000-000000000005', v_uid, 'level_up', '',
      null, '{"count":"5","level":"Rising Hero"}'::jsonb,
      now() - interval '20 hours', now() - interval '1 day'),

    -- badge_collected → collected 6 icons, gift Root Further (read).
    ('78000000-0000-0000-0000-000000000006', v_uid, 'badge_collected', '',
      null, '{"count":"6","gift":"Root Further"}'::jsonb,
      now() - interval '2 days', now() - interval '3 days'),

    -- review_request → 1 flagged message awaiting review (read).
    ('78000000-0000-0000-0000-000000000007', v_uid, 'review_request', '',
      null, '{"count":"1"}'::jsonb,
      now() - interval '4 days', now() - interval '5 days'),

    -- content_hidden → open the SENT kudo that was hidden (read).
    ('78000000-0000-0000-0000-000000000008', v_uid, 'content_hidden', '',
      '4b000000-0000-0000-0000-000000000002',
      '{}'::jsonb, now() - interval '5 days', now() - interval '6 days')
  on conflict (id) do nothing;

  raise notice 'seeded 8 notifications for ngovantien93@gmail.com';
end $$;
