# GymPulse — reference-video design & network integration

## Video analysis and implementation scope

Source: User-supplied 10.93-second vertical recording of a Verdelo financial dashboard animation. The dashboard portion shows an almost-black forest-green application, a mint active navigation pill, compact sidebar, top search control, glass panels, a stacked payment card, animated line/bar visualizations, and blur-to-focus route changes. Only the **visual interaction principles** are adapted here; GymPulse does not reproduce banking controls or claim financial functionality.

### What maps to a real GymPulse feature

| Reference pattern | GymPulse implementation | Real behavior |
|---|---|---|
| Mint sliding nav state | `workspace-nav.tsx` | Next.js pages are real routes, animated Motion `layoutId` selection |
| Keyboard-oriented header search | `command-search.tsx` | `Ctrl/⌘+K` or `/` opens route search; Enter opens the first result |
| Stacked bank-card slider | `athlete-card-deck.tsx` | Three swipeable cards show latest workout, computed volume and actual PR |
| Two-column visual dashboard | `dashboard/page.tsx` | Athlete-card panel and animated weekly chart, followed by real metrics |
| Graph growth when switching panels | `training-charts.tsx` | Recharts animations, updated from completed Supabase workouts |
| Blur/focus transitions | `motion-system.tsx` | Respect reduced-motion preference; no artificial waiting timers |
| Connectivity motif | `network-status.tsx` | GET `/api/health` every 60s and by explicit refresh; only verified authenticated query can show live connection |

### Network architecture

`Browser (Next.js App Router)` -> `Next.js route handlers/server components` -> `Supabase Auth + RLS protected PostgreSQL`.

- Student signs in with a validated Supabase Auth session.
- `src/proxy.ts` and the protected workspace server layout check identity before granting workspace access.
- SQL RLS policies guard records in the user's existing seven-table schema. Do not use a service-role key in browser code.
- Workout CRUD uses existing server endpoints, goal calculations use saved workouts, analytics and reports query authenticated rows.
- The network status reports `Database connected` **only** when the health API returns `auth: authenticated`, `database: reachable`, and `schema: ready`; it never interprets a signed-out response as a green connection.
- The network indicator is informational, not a transaction confirmation and not realtime sync. Records are saved by the existing API operations.

### UX and accessibility

- Desktop sidebar can be collapsed; mobile navigation uses a backdrop and an accessible menu toggle.
- Main search opens via button, `Ctrl/⌘+K`, or `/` (when not typing in a text field); closing via Escape or close button.
- Card deck supports arrow buttons, discrete slide indicators, and horizontal swipe; all destination buttons route to working pages.
- Sensitive data is neither placed in a sample screenshot nor hardcoded in the UI.
- Reduced-motion and reduced-transparency media queries are supported.
- Dashboard displays honest empty states for accounts with no workout history.

## Installation — preserve your current Supabase database

1. Extract the project ZIP and open the inner `gympulse` folder.
2. Copy your **existing `.env.local`** from the working project into this root. The ZIP does not contain credentials.
3. Run `npm install`, `npm run scaffold-check`, `npm run test:unit`, `npm run typecheck`, `npm run lint`, `npm run build` one command at a time.
4. If those succeed, run `npm run dev` and visit `/dashboard`, `/workouts`, `/goals`, `/insights`, `/progress`, `/reports`.
5. Keep only one local development server running on port 3000; avoid old server instances.
6. Run `npm run test:smoke` with `npm run start` running on another terminal. Smoke tests are anonymous only; also manually test data isolation with a second student account.

**Do not rerun SQL migrations or create a fresh Supabase project.** The UI references the existing schema and routes unchanged.

### Acceptance checks before claiming production readiness

- [ ] `npm run typecheck`, lint, production build, and smoke test all pass on your machine.
- [ ] Session expires/logs out without leaking private data.
- [ ] User B cannot read, edit, or export User A's workout, goals, or profile.
- [ ] Swipeable cards, header search, nav, and dashboard charts work on desktop and touch mobile.
- [ ] Disconnect database briefly: status displays failure rather than green and existing records are not overwritten.
- [ ] Record, edit, and delete a workout: metrics, cards, goals, and reports recalculate correctly after a reload.
- [ ] Test keyboard and reduced-motion modes.
- [ ] Configure production HTTPS domain, Supabase redirect URLs, outbound confirmation email, and Vercel environment values before deployment.

## Verification completed in this generated artifact

- Source/import validation and TypeScript/TSX parsing completed.
- Unit tests completed including route guards and strict health-response classification.
- Original SQL and API route content compared byte-for-byte to the preceding release.

**Not completed here:** dependency-backed Next.js production build, live Supabase connection, browser rendering, or two-account security audit because no user's credentials and running Supabase project are available in this environment. Report those as unverified until tested on the actual deployment.
