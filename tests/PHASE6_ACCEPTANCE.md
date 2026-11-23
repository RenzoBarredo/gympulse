# GymPulse Phase 6 — Integration & Security Acceptance

Use the installed project on **your own computer**, signed into your own Supabase project. These tests are NOT marked passed until you run them. Use a second test account for privacy checks and never share credentials.

## Basic server checks

- [ ] Stop earlier Next.js processes. Start this exact project's `npm run dev` and visit `/dashboard`.
- [ ] `npm run doctor`, `npm run scaffold-check`, `npm run test:unit`, `npm run typecheck`, `npm run lint`, and `npm run build` complete without errors.
- [ ] Logged out, `/api/health` returns `auth: sign_in_required`, `database: not_checked` (NOT a false database outage).
- [ ] Logged in, `/api/health` returns `auth: authenticated`, `database: reachable`, `schema: ready`.

## Full end-to-end scenario (Account A)

- [ ] Sign up, confirm email, sign in, sign out, sign back in.
- [ ] Password reset email and new password sign-in succeed.
- [ ] Update profile; refresh and confirm changes persist.
- [ ] Create workout with two exercises, multiple sets, some bodyweight; refresh and confirm records persist.
- [ ] Confirm Dashboard, Training Insights and Reports show matching completed workout totals and volume.
- [ ] Create all four types of goals. Confirm progress matches workout history.
- [ ] Edit a completed workout's sets. Confirm dashboard total, personal records, goal progress, and CSV export all change accordingly.
- [ ] Delete a disposable workout. Confirm journal, charts, goals and CSV no longer show its data.
- [ ] Download CSV and check all columns/rows, date filters, and incomplete-set calculation.
- [ ] Sign into a second browser/device with same account, verify recent updates appear.

## Read-only database audit

- [ ] In the Supabase SQL Editor, run the checks in `tests/PHASE6_DATABASE_AUDIT.sql`. Confirm all seven tables exist, RLS is enabled on each, and both expected RPCs exist. Note: this audit does not prove policy correctness.

## Privacy and failure handling (Account B)

- [ ] Account B cannot see Account A's workouts, goals, profile or CSV data.
- [ ] Account B receives 404/authorization failure when using a workout/goal UUID from Account A; no records are changed.
- [ ] Cross-site write tests are rejected (requires valid session and a test runner; do not paste real credentials into scripts).
- [ ] Check expired session behavior: redirect to login or return 401 rather than showing private data.
- [ ] Temporarily disconnect network while saving a disposable workout, verify clear error and no false success toast. Reconnect and retry.
- [ ] With browser extensions disabled, no hydration mismatch persists.

## Acceptance evidence

Record each test's pass/fail, browser, local date/time, and screenshot or error text. This is a manual acceptance checklist, not a claim of automated coverage. Server-side Supabase RLS guarantees must be verified using two real test accounts before production.
