# GymPulse Phase 3 acceptance checks (not yet executed against live Supabase)

1. **Auth:** register Student A, confirm email, sign in, logout, sign back in.
2. **Protection:** `/dashboard`, `/workouts`, `/profile` redirect to `/login` when not authenticated.
3. **Workout creation:** Student A saves a workout with 2 exercises and at least 2 sets each; browser refresh retains it.
4. **Volume:** save bench press 40 kg × 10 reps × 3 sets; dashboard training volume increases by exactly 1,200 kg. Null-weight bodyweight reps add no weighted volume.
5. **Edit:** change one 40 kg set to 45 kg; total volume changes by 50 kg. Save twice without duplicated sets.
6. **Delete:** remove a workout; dashboard totals and history immediately reflect deletion.
7. **Second user:** Student B's dashboard must not reveal Student A's history; accessing A's edit URL must return 404. Direct POST/DELETE requests targeting A's IDs must be rejected by authorization/RLS.
8. **SQL/RLS:** test SELECT/INSERT/UPDATE/DELETE on each user-owned table using two authenticated JWTs; note that merely creating policies is not a passing test.
9. **Email:** recover password using confirmation token URL. Recovery link expires; arbitrary invalid token is rejected.
10. **Failure modes:** set a bad Supabase URL and see a truthful connection failure; no fabricated success or placeholder data.
11. **Validation:** negative reps, future workout date, invalid exercise ID, extremely long notes and duplicate positions fail without partial records.
12. **Production checks:** run `npm run typecheck`, `npm run lint`, `npm run build` and Playwright tests when the environment has dependencies.
