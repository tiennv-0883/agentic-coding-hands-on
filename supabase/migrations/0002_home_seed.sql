-- Migration: 0002_home_seed.sql
-- Purpose:   Seed initial data for the Home screen (awards + kudos feature flag).
-- Apply:     After 0001_home_schema.sql. Paste into SQL Editor → Run.
-- Idempotent: yes — uses ON CONFLICT guards; safe to re-run.

-- ─── feature_flags ──────────────────────────────────────────────────────────
insert into public.feature_flags (key, enabled)
values ('kudos', true)
on conflict (key) do update set enabled = excluded.enabled;

-- ─── awards ─────────────────────────────────────────────────────────────────
-- image_key references local bundled RN assets (src/assets/home/top_talent.png etc.).
-- Populated here so the data layer can map key → require() at runtime (phase 6).
insert into public.awards (name, image_key, description, sort_order)
values
  (
    'Top Talent',
    'top_talent',
    'Giải thưởng dành cho cá nhân xuất sắc nhất.',
    1
  ),
  (
    'Top Project',
    'top_project',
    'Giải thưởng dành cho dự án xuất sắc nhất.',
    2
  )
on conflict do nothing;
