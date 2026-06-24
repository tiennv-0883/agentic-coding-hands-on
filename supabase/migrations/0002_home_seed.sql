-- Migration: 0002_home_seed.sql
-- Purpose:   Seed initial data for the Home screen (awards + kudos feature flag).
-- Apply:     After 0001_home_schema.sql. Paste into SQL Editor → Run.
-- Idempotent: yes — uses ON CONFLICT guards; safe to re-run.

-- ─── feature_flags ──────────────────────────────────────────────────────────
insert into public.feature_flags (key, enabled)
values ('kudos', true)
on conflict (key) do update set enabled = excluded.enabled;

-- ─── awards ─────────────────────────────────────────────────────────────────
-- image_key references local bundled RN assets; the data layer maps key → require().
-- Idempotent: remove these seed rows first (clears any earlier duplicates), then
-- re-insert. Safe to run repeatedly; only touches these 3 keys.
delete from public.awards
where image_key in ('top_talent', 'top_project', 'top_project_leader');

insert into public.awards (name, image_key, description, sort_order)
values
  (
    'Top Talent',
    'top_talent',
    'Giải thưởng Top Talent vinh danh những cá nhân xuất sắc nhất.',
    1
  ),
  (
    'Top Project',
    'top_project',
    'Giải thưởng Top Project vinh danh các tập thể dự án xuất sắc nhất.',
    2
  ),
  (
    'Top Project Leader',
    'top_project_leader',
    'Giải thưởng Top Project Leader vinh danh những nhà lãnh đạo dự án xuất sắc nhất.',
    3
  )
on conflict do nothing;
