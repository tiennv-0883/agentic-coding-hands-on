-- Migration: 0016_hero_badge_unique_senders
--
-- Purpose:
--   The "Thể lệ" (rules) screen defines the Hero badge as FOUR tiers driven by
--   the number of UNIQUE senders who gave a sunner Kudos:
--     New Hero    1-4 senders
--     Rising Hero 5-9 senders
--     Super Hero  10-20 senders
--     Legend Hero >20 senders
--   The app previously derived the badge from kudos_received_count (total volume)
--   with only two tiers. Add a dedicated unique_sender_count column so the badge
--   reflects the rule. kudos_received_count stays for the star-tier visual.
--
--   Backfill seeds unique_sender_count = kudos_received_count to preserve the
--   intended badge level of the existing seed data. A live trigger that maintains
--   a true COUNT(DISTINCT sender_id) on kudos insert is deferred (out of scope).
--
-- Apply instructions:
--   Run via `supabase db push` or the SQL editor / psql. Idempotent.

alter table public.sunners
  add column if not exists unique_sender_count int not null default 0;

-- Backfill from the existing received-count signal (preserves seeded badge tiers).
update public.sunners
   set unique_sender_count = kudos_received_count
 where unique_sender_count = 0
   and kudos_received_count > 0;

comment on column public.sunners.unique_sender_count is
  'Number of unique senders who gave this sunner Kudos. Drives the Hero badge tier (Thể lệ rules). Seeded = kudos_received_count; live distinct-sender maintenance is future work.';
