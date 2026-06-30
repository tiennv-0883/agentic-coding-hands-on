-- Migration: 0020_seed_test_profile_department
--
-- Bug: the Profile tab showed no "Phòng ban" (department) for the test account.
-- Root cause: that sunner row was auto-provisioned by 0019 (full_name + avatar
-- only), so department_id (and role_code) were NULL. The 0004 seed's department
-- assignment was skipped because the auth user did not exist when 0004 ran.
--
-- Fix: backfill department_id (+ role_code) for the test account's sunner.
-- COALESCE only fills NULLs, so a real value set elsewhere is never overwritten.
-- department '11111111-…0001' = "CEVC2" (seeded in 0004).
--
-- Apply instructions:
--   Run via `supabase db push` or the SQL editor / psql. Idempotent.
--   Requires the departments seed (0004) to be applied first (FK).

do $$
declare
  v_uid uuid;
begin
  select id into v_uid
    from auth.users
   where email = 'ngo.van.tien@sun-asterisk.com'
   limit 1;

  if v_uid is null then
    raise notice 'test user not found — skipping profile department backfill';
    return;
  end if;

  update public.sunners
     set department_id = coalesce(department_id, '11111111-0000-0000-0000-000000000001'),
         role_code     = coalesce(role_code, 'SE')
   where auth_user_id = v_uid;
end $$;
