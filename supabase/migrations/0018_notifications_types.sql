-- Migration: 0018_notifications_types
--
-- Purpose:
--   The Notifications screen ([iOS] Notifications) renders 7 notification types,
--   each with a type-specific icon, a templated message (with variables), and a
--   tap target. The base notifications table (0001) only had {title, body,
--   read_at} and a SELECT-only RLS policy. Extend it to support:
--     - `type`      : which of the 7 notification kinds (drives icon + nav)
--     - `target_id` : optional id of the entity to open on tap (e.g. a kudo)
--     - `params`    : jsonb bag of template variables ({name}, {count}, ...)
--   and add an UPDATE RLS policy so users can mark their own notifications read.
--
--   Also seed one notification of each type for the test account so the screen
--   has content to render.
--
-- Apply instructions:
--   Run via `supabase db push` or the SQL editor / psql. Idempotent.

alter table public.notifications
  add column if not exists type      text  not null default 'kudos_received',
  add column if not exists target_id uuid,
  add column if not exists params    jsonb not null default '{}'::jsonb;

-- Constrain `type` to the 7 known kinds (drop-then-add for idempotency).
alter table public.notifications
  drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check check (type in (
    'kudos_received',
    'heart_received',
    'secret_box',
    'level_up',
    'content_hidden',
    'badge_collected',
    'review_request'
  ));

-- UPDATE RLS: a user may update only their own notifications (mark read).
do $$ begin
  if not exists (
    select 1 from pg_policies where tablename = 'notifications' and policyname = 'notif_update'
  ) then
    create policy notif_update on public.notifications
      for update to authenticated
      using (user_id = auth.uid())
      with check (user_id = auth.uid());
  end if;
end $$;

-- ─── Seed: one notification of each type for the test account ────────────────
do $$
declare
  v_uid uuid;
begin
  select id into v_uid
    from auth.users
   where email = 'ngo.van.tien@sun-asterisk.com'
   limit 1;

  if v_uid is null then
    raise notice 'test user not found — skipping notifications seed';
    return;
  end if;

  insert into public.notifications (id, user_id, type, title, target_id, params, read_at, created_at)
  values
    ('77777777-0000-0000-0000-000000000001', v_uid, 'kudos_received', '', '49000000-0000-0000-0000-000000000001',
      '{"name":"Huỳnh Dương Xuân Nhật"}'::jsonb, null, now() - interval '15 minutes'),
    ('77777777-0000-0000-0000-000000000002', v_uid, 'heart_received', '', '49000000-0000-0000-0000-000000000011',
      '{"name":"Minh Anh"}'::jsonb, null, now() - interval '1 hour'),
    ('77777777-0000-0000-0000-000000000003', v_uid, 'secret_box', '', null,
      '{}'::jsonb, null, now() - interval '1 day'),
    ('77777777-0000-0000-0000-000000000004', v_uid, 'level_up', '', null,
      '{"count":"10","level":"Super Hero"}'::jsonb, now() - interval '20 hours', now() - interval '1 day'),
    ('77777777-0000-0000-0000-000000000005', v_uid, 'content_hidden', '', '49000000-0000-0000-0000-000000000012',
      '{}'::jsonb, now() - interval '10 days', now() - interval '1 month'),
    ('77777777-0000-0000-0000-000000000006', v_uid, 'badge_collected', '', null,
      '{"count":"6","gift":"Root Further"}'::jsonb, now() - interval '10 days', now() - interval '1 month'),
    ('77777777-0000-0000-0000-000000000007', v_uid, 'review_request', '', null,
      '{"count":"3"}'::jsonb, now() - interval '10 days', now() - interval '1 month')
  on conflict (id) do nothing;
end $$;
