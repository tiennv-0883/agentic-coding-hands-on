-- Migration: 0005_kudos_storage.sql
-- Purpose:   Create the `kudos-photos` Storage bucket for user-uploaded kudo images.
--            Policies: authenticated INSERT + public SELECT on storage.objects.
-- Apply:     After 0004_kudos_seed.sql. Paste into Supabase Dashboard → SQL Editor → Run
--            (or `supabase db push`).
-- Idempotent: yes — bucket insert uses ON CONFLICT DO NOTHING;
--             policies are guarded by pg_policies existence checks.

-- ─── Create bucket ────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('kudos-photos', 'kudos-photos', true)
on conflict (id) do nothing;

-- ─── RLS on storage.objects ───────────────────────────────────────────────────

-- Authenticated users can upload objects to the kudos-photos bucket.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename  = 'objects'
      and policyname = 'kudos_photos_insert'
  ) then
    create policy kudos_photos_insert on storage.objects
      for insert to authenticated
      with check (bucket_id = 'kudos-photos');
  end if;
end $$;

-- Anyone (including unauthenticated) can read objects from the kudos-photos bucket.
do $$ begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename  = 'objects'
      and policyname = 'kudos_photos_select'
  ) then
    create policy kudos_photos_select on storage.objects
      for select to public
      using (bucket_id = 'kudos-photos');
  end if;
end $$;
