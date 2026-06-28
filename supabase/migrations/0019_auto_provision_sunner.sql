-- Migration: 0019_auto_provision_sunner
--
-- Bug: after signing in with Google, the Profile screen shows nothing — because
-- no `sunners` directory row exists for the authenticated user. Until now a
-- sunners row was created ONLY by the 0004 seed (and only for the single test
-- email), so every other Google account had no row → useCurrentSunner() returns
-- null → the Profile header renders empty strings.
--
-- Root-cause fix: auto-provision a sunners row for every auth user.
--   1. An AFTER INSERT trigger on auth.users creates the row on signup, pulling
--      the display name + avatar from the Google identity metadata.
--   2. A one-time backfill creates rows for users who already signed in before
--      this migration (e.g. the currently-broken account).
--
-- sunners columns: only full_name is NOT NULL; role_code / department_id /
-- avatar_url are nullable; kudos_received_count + unique_sender_count default 0.
-- The partial unique index sunners_auth_user_id_idx (WHERE auth_user_id IS NOT
-- NULL) guards against duplicates; the inserts use a matching ON CONFLICT.
--
-- Apply instructions:
--   Run via `supabase db push` or the SQL editor / psql. Idempotent.

-- Display name + avatar resolved from Supabase auth metadata (Google fills
-- full_name/name + avatar_url/picture). Falls back to the email local-part.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.sunners (auth_user_id, full_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Sunner'
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    )
  )
  on conflict (auth_user_id) where auth_user_id is not null do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ─── One-time backfill: existing auth users with no sunners row ───────────────
insert into public.sunners (auth_user_id, full_name, avatar_url)
select
  u.id,
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Sunner'
  ),
  coalesce(
    u.raw_user_meta_data ->> 'avatar_url',
    u.raw_user_meta_data ->> 'picture'
  )
from auth.users u
where not exists (
  select 1 from public.sunners s where s.auth_user_id = u.id
)
on conflict (auth_user_id) where auth_user_id is not null do nothing;
