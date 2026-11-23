# GymPulse Phase 5 — Acceptance Testing

This is an academic acceptance checklist. A static check or a screenshot is **not** proof that production security, data persistence, and every new feature work.

## Before testing

- Keep the same Supabase project and auth credentials as Phase 4. Do not repeat any migrations.
- Extract the Phase 5 folder separately; copy `.env.local` (never share its contents).
- Run `npm install`, `npm run scaffold-check`, `npm run test:unit`, `npm run typecheck`, `npm run lint`, and `npm run build`.
- Stop the previous Next.js server and start **only** the Phase 5 app on port 3000.

## Student exercises and personal records

1. With account A, create two dated workouts containing Bench Press sets: 40 kg × 10, then 50 kg × 5.
2. Open `/progress` and select Bench Press. All-time top load should show **50 kg** and total weighted volume should show **650 kg**.
3. On `/reports`, select the range containing both workouts; totals should show two completed sessions and 650 kg volume.
4. Edit second session to 45 kg × 5. Top load should become **45 kg**; total volume **625 kg**.
5. Delete second session; top load should be **40 kg** and total volume **400 kg**.

## Goals and automatic progress

1. On `/goals`, create a `max_weight` goal for Bench Press from baseline 20 kg to target 60 kg. Confirm progress matches the highest recorded set. Save a new 60 kg completed set and confirm 100% and Completed.
2. Edit or delete the 60 kg set and confirm goal progress falls and Completed reverses to In progress. Observe snapshot history if available.
3. Create a weekly session target of 2. Complete two workouts this week and confirm **Target met this week**. A new Monday starts a fresh current-week measurement.
4. Create a total workout-count goal. Confirm it changes when workouts are created or removed.
5. Edit a goal's target, archive it, reopen it, and delete the disposable goal. Ensure the app displays a confirmation before permanent deletion.

## Reports and exports

1. Pick a range with no workouts. Expect zero totals and a genuine empty chart.
2. Pick a range with workouts. Confirm summary and chart agree with saved sets.
3. Click **Download CSV**. Confirm it contains the expected dates, exercise names, weights, reps, and one row per saved set.
4. Create a workout note beginning with `=2+2`. Export CSV and verify its cell is escaped to prevent spreadsheet formula execution.
5. Verify invalid/future/greater-than-366-day ranges are rejected with helpful errors.

## Security and persistence

1. Refresh each page. Data must persist.
2. Sign in with account B. Account A's workouts, goals, progress and CSV must not be accessible.
3. Log out and attempt `/api/reports/workouts?from=2026-11-01&to=2026-11-21`; expect **401**, not a CSV containing someone else's private data.
4. Attempt editing account A's goal via account B using the route. Expect not found/denied.
5. Never publish a secret Supabase key in `NEXT_PUBLIC_*` variables; verify RLS is still enabled for all seven tables.

## Known limits

- No real Supabase browser integration test was performed in the packaging environment.
- Goal progress values are derived from complete user workout history. `goal_progress` snapshots are recorded on normal app mutations; edits made directly using Supabase SQL may bypass that snapshot synchronization. Live values still recalculate on page load.
- No nutrition or body measurements module is included.
- All-time exercise records are maximum recorded external weights; they are not estimated one-repetition maximums.
- Date-range reports are limited to 366 days per download. Workouts with more than 20,000 sessions require a narrower query.
