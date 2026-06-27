/**
 * Migration: 0006_kudos_rls_write
 *
 * Purpose:
 *   Add INSERT RLS policies for `kudos` and `kudo_hashtags` tables.
 *   Without these policies, Supabase/Postgres default-deny blocks all INSERT
 *   operations from authenticated clients even though SELECT policies exist.
 *
 * Apply instructions:
 *   Run this migration against your Supabase project via:
 *     supabase db push
 *   or manually via the Supabase SQL editor / psql.
 *   The script is idempotent — safe to run multiple times.
 */

-- kudos: authenticated sender must match their own sunners row
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'kudos' and policyname = 'kudos_insert'
  ) then
    create policy kudos_insert on public.kudos
      for insert to authenticated
      with check (
        sender_id = (
          select id from public.sunners where auth_user_id = auth.uid()
        )
      );
  end if;
end $$;

-- kudo_hashtags: only the kudo's creator may link hashtags
do $$ begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'kudo_hashtags' and policyname = 'kudo_hashtags_insert'
  ) then
    create policy kudo_hashtags_insert on public.kudo_hashtags
      for insert to authenticated
      with check (
        exists (
          select 1 from public.kudos k
          join public.sunners s on s.id = k.sender_id
          where k.id = kudo_id
            and s.auth_user_id = auth.uid()
        )
      );
  end if;
end $$;
