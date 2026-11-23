# GymPulse Phase 7 — Release Acceptance Checklist

**Status: Pending live verification.** Check a box only after running the test. Record who tested it, device/browser, date, a result (pass/fail), and evidence ID. Do not upload real keys or student personal data in screenshots.

## A. Build and source quality

- [ ] `npm install` succeeds on Node.js 22 LTS or a compatible newer LTS.
- [ ] `npm run scaffold-check` succeeds.
- [ ] `npm run test:unit` succeeds, including Phase 7 release tests.
- [ ] `npm run typecheck` succeeds without ignored diagnostics.
- [ ] `npm run lint` succeeds.
- [ ] `npm run release:check` passes using your own `.env.local` (never share the file).
- [ ] `npm run build` completes successfully.
- [ ] `npm run start` serves the production build; the site does not require `npm run dev` to function.
- [ ] `npm run test:smoke` passes against the local production server.

## B. Real accounts and database

- [ ] Registration and email confirmation work with a deliverable email.
- [ ] Login, logout, refresh, expired session, and password recovery work.
- [ ] Existing student workouts persist from the earlier phases.
- [ ] Creating, editing and deleting workouts updates dashboard, goals, progress charts and CSV.
- [ ] All seven tables have RLS on; SQL audit returns expected results.
- [ ] Student B cannot read or modify Student A's private profiles, workouts, sets, goals or CSV; verify both UI and direct API requests.
- [ ] Anonymous POST/GET to private API endpoints are rejected. Cross-site authenticated POSTs are rejected. No service-role key is in the frontend.
- [ ] Failed network requests produce errors, not a fake saved/success notification.

## C. Visual quality and accessibility

- [ ] Desktop, tablet and mobile layouts have no overflow or blocking dialogs.
- [ ] Keyboard users can reach nav items, form fields, Save, Delete and dialogs.
- [ ] Form errors and toast statuses are understandable; charts have accompanying text summaries.
- [ ] With extensions disabled, no React hydration errors remain.
- [ ] Charts display correct empty state and real data, not hardcoded statistics.

## D. Production deployment

- [ ] GitHub repository is private, `.env.local` excluded, no credentials/real student data in Git history.
- [ ] Vercel project imports the correct `gympulse` application root; deployment uses production env variables.
- [ ] Supabase Auth Site URL matches exact HTTPS production domain, and redirect allow list includes the required production auth links and localhost if development remains needed.
- [ ] Custom SMTP is configured and signup/password recovery emails actually arrive, or release is restricted to a controlled demo.
- [ ] The live site has TLS and expected security headers; no `.env.local` or service-role secrets are publicly retrievable.
- [ ] Production `/api/health` reports `auth=authenticated`, `database=reachable`, `schema=ready` when signed in.
- [ ] `GYMPULSE_BASE_URL=https://YOUR_REAL_DOMAIN npm run test:smoke` passes (use PowerShell alternative in deployment guide).
- [ ] A production two-account privacy test passes before real student use.
- [ ] Rollback method and backup owner are identified.

## E. Academic demonstration

- [ ] Test account A has synthetic sample workouts and goals; all sample records clearly labeled demo data.
- [ ] Demonstrate login, dashboard, workout create/edit/delete, goal update, charts, profile, CSV, logout.
- [ ] Demonstrate network/database integration by creating on one device and reading from another with the same account.
- [ ] Explain RLS and show the two-account isolation test without exposing private IDs or secrets.
- [ ] Prepare capstone limitations: university affiliation is self-reported (not institution-verified), progress depends on accurate manual logging, real deployment cost/uptime depend on hosting plan.

**Release decision:** GO / NO-GO: ______  Date: ______  Tester: ______  Failed tests / evidence: ______

If any security or data-loss check fails, mark **NO-GO** and do not deploy for real student use.
