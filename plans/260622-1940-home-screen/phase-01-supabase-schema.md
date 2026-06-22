# Phase 1 — Supabase Schema + Migrations + Seed + RLS

**Track:** B | **Priority:** P1 | **Status:** completed | **Depends on:** none

## Context
Design defines NO DB schema (`design/home-design-notes.md` §39). Invent minimal schema for
awards list, kudos feature flag, notifications unread count. App already points at a hosted
Supabase project via `src/config/env.ts` (anon key). No `supabase/` dir exists yet — create it.

## Requirements (functional)
- `awards`: id, name, image_url, description, sort_order, created_at — feeds Awards section (4.2).
- Kudos flag: gate Kudos section (5.x). **Decision: `feature_flags(key,enabled)` table, NOT env.**
  Rationale: lets ops toggle Kudos remotely without app rebuild; design treats it as runtime
  data (`isKudosAvailable`). Env flag would require redeploy — worse fit. KISS: single-row read.
- `notifications`: id, user_id (→ auth.users), title, body, read_at, created_at → unread count
  = `where user_id = auth.uid() and read_at is null`.
- Seed: awards "Top Talent", "Top Project" (from design 4.2); `feature_flags('kudos', true)`.

## Non-functional / Security (RLS — MANDATORY)
- `awards`, `feature_flags`: public-read for `authenticated` role (SELECT only). No write policy.
- `notifications`: SELECT only `where user_id = auth.uid()`. No client insert/update (server-only).
- Anon key is client-safe; RLS is the enforcement boundary. No service-role key in app/repo.

## Data flow
`HomeScreen → react-query hook → supabase.from('awards').select() → RLS filters → rows`.
401 (expired/invalid JWT) and 403 (RLS denies / disabled account) surface to phase 2 error router.

## Files to create
- `supabase/migrations/0001_home_schema.sql` — tables + indexes + enable RLS + policies.
- `supabase/migrations/0002_home_seed.sql` — seed awards + kudos flag (idempotent upserts).
- `supabase/README.md` — how to apply to hosted project (below).

## Files to modify
- `docs/system-architecture.md` — add "Data Model" section (schema + RLS summary).

## SQL (authoritative draft)
```sql
-- 0001_home_schema.sql
create table if not exists public.awards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists awards_sort_idx on public.awards (sort_order);

create table if not exists public.feature_flags (
  key text primary key,
  enabled boolean not null default false
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_unread_idx
  on public.notifications (user_id) where read_at is null;

alter table public.awards         enable row level security;
alter table public.feature_flags  enable row level security;
alter table public.notifications  enable row level security;

create policy awards_read   on public.awards        for select to authenticated using (true);
create policy flags_read    on public.feature_flags for select to authenticated using (true);
create policy notif_read    on public.notifications  for select to authenticated using (user_id = auth.uid());
```
```sql
-- 0002_home_seed.sql
insert into public.feature_flags (key, enabled) values ('kudos', true)
  on conflict (key) do update set enabled = excluded.enabled;
insert into public.awards (name, description, sort_order) values
  ('Top Talent',  'Giải thưởng dành cho cá nhân xuất sắc nhất.', 1),
  ('Top Project', 'Giải thưởng dành cho dự án xuất sắc nhất.',   2)
  on conflict do nothing;  -- image_url filled after asset hosting (phase 6)
```

## Applying to hosted project
Document both in `supabase/README.md`:
1. **Dashboard (no CLI):** Supabase Dashboard → SQL Editor → paste each migration → Run.
2. **CLI (preferred for repeatability):** `supabase link --project-ref <ref>` then
   `supabase db push` (requires `SUPABASE_ACCESS_TOKEN`, kept out of repo).
Note migrations are idempotent so re-running is safe.

## Implementation steps
1. Create `supabase/migrations/` dir + the two SQL files above.
2. Create `supabase/README.md` with apply instructions + RLS rationale.
3. Apply to hosted project via SQL Editor (manual, by dev with dashboard access).
4. Verify: `select count(*) from awards;` = 2; `feature_flags` kudos = true.
5. Update `docs/system-architecture.md` Data Model section.

## Todo
- [x] 0001_home_schema.sql (tables, indexes, RLS, policies)
- [x] 0002_home_seed.sql (idempotent seed)
- [x] supabase/README.md (apply + RLS notes)
- [x] Apply to hosted project + verify row counts
- [x] docs/system-architecture.md Data Model section

## Success criteria
- All 3 tables exist with RLS enabled; policies present.
- Authed `select` on awards returns 2 seeded rows (supports TC_GUI_001 awards populated).
- `notifications` select scoped to caller (supports TC_GUI_005 unread badge data).
- `feature_flags.kudos = true` readable (supports TC_FUN_011 Kudos shown when flag true).

## Risk assessment
| Risk | L×I | Mitigation |
|------|-----|-----------|
| RLS misconfig leaks others' notifications | L×High | Policy uses `auth.uid()`; verify with 2nd user before sign-off |
| Hosted apply forgotten → empty Awards in app | M×Med | Phase 2 empty-state handles gracefully; README step 4 verify |
| `gen_random_uuid()` needs pgcrypto | L×Low | Enabled by default on Supabase; note in README |

## Next steps
Unblocks phase 2 (data layer needs table shapes + RLS behavior for 401/403 wiring).
