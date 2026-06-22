# Supabase Migrations

## Applying to the hosted project

Run migrations **in order** (0001 → 0002). Both are idempotent — re-running is safe.

### Option A — Supabase Dashboard (no CLI)

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → select your project.
2. Go to **SQL Editor**.
3. Paste the contents of `migrations/0001_home_schema.sql` → **Run**.
4. Paste the contents of `migrations/0002_home_seed.sql` → **Run**.
5. Verify:
   ```sql
   select count(*) from public.awards;           -- expected: 2
   select * from public.feature_flags;           -- expected: kudos = true
   select count(*) from public.notifications;    -- expected: 0 (empty until users notify)
   ```

### Option B — Supabase CLI (preferred for repeatability)

```bash
# Install CLI once: brew install supabase/tap/supabase
supabase link --project-ref <YOUR_PROJECT_REF>   # finds ref in Dashboard → Settings → General
supabase db push
```

`SUPABASE_ACCESS_TOKEN` must be set (from Dashboard → Account → Access tokens). Never commit this token.

## Notes

- **`gen_random_uuid()`** requires `pgcrypto` or Postgres 13+. Both are enabled by default on Supabase.
- **RLS** is enforced at the database level:
  - `awards` + `feature_flags`: readable by any authenticated user (SELECT only; no client writes).
  - `notifications`: each user reads only rows where `user_id = auth.uid()`.
  - The app only uses the anon key — RLS is the sole enforcement boundary.
- `awards.image_key` maps to a locally bundled React Native asset (e.g. `top_talent` → `src/assets/home/top_talent.png`). The mapping is resolved at runtime in the data layer (phase 6 integration).
