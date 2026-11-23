# GymPulse Phase 4 — Acceptance checks

Use an actual verified student account with a working Supabase project. These tests cannot be completed by checking source files alone.

1. Sign in, open `/dashboard`, and verify the authenticated student's display name and all-time counts.
2. Record one weighted workout with two exercises and multiple sets; the dashboard, eight-week frequency chart, eight-week volume chart, and recent workout list should update.
3. Change a set's weight and save; the dashboard and chart totals should recalculate without duplicating the workout.
4. Select `Volume` / `Workouts` in the chart toggle and inspect both views at desktop and mobile sizes.
5. Open `/insights`. Verify the recent exercise list, heaviest weight, 14-day calendar, and eight-week activity use recorded data, including rest days.
6. Open `/workouts`, filter by notes and exercise, filter by an inclusive date range, then reset all filters.
7. Delete a test workout. All related dashboard, history, and insight numbers must decrease accordingly.
8. Click sidebar `Collapse sidebar`, then `Expand sidebar` on desktop. Verify the page content resizes and navigation remains functional.
9. Open a mobile-sized view, open the navigation drawer, switch routes, and check the drawer closes.
10. Verify the loading state, empty states on a new student account, and that no fabricated workout data appears.
11. Sign in as Student B: verify that no Student A records are visible. Also test an attempt to access Student A's workout edit route.
12. Confirm the browser hydration warning does not recur when the injecting extension is disabled. Do not hide hydration errors with `suppressHydrationWarning`.
13. Run `npm run scaffold-check`, `npm run test:unit`, `npm run typecheck`, `npm run lint`, and `npm run build` locally. Report any errors rather than assuming success.

## Scope of these checks

Phase 4 provides UI improvements and *recent* workout analytics. It does not yet implement fitness-goal CRUD, all-time personal records, custom-range reports, or CSV export; those are Phase 5 tasks.
