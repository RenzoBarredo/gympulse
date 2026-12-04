# GymPulse — A Web-Based Workout Performance and Fitness Progress Monitoring System for Student Gym-Goers at Batangas State University Alangilan Campus.

**GymPulse: A Web-Based Workout Progress and Fitness Goal Monitoring System for Student Gym-Goers at Batangas State University**

**Current status: Release candidate, NOT a verified live deployment.** This project includes the original working Next.js/Supabase workflow and Phase 7 deployment checks. The existing Supabase database, seven tables, three Phase 3 migrations, student accounts, workouts, goals and reports are preserved. **No SQL migrations are added for Phase 7.**

## What's new in Phase 7

- **Release prerequisites:** `npm run release:check` validates required files, Node version, existing base Supabase URL, publishable key format, and `.gitignore` without printing credentials.
- **Non-destructive smoke test:** `npm run test:smoke` checks public pages, anonymous access restrictions, API health JSON, and the `nosniff` security header of the running application. The test does not create or modify student data.
- **Security response headers:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-Permitted-Cross-Domain-Policies` via `next.config.ts`.
- **Crawler hints:** `src/app/robots.ts` tells crawlers not to index private routes. Authentication and RLS, not robots.txt, protect data.
- **Read-only database audit:** `tests/PHASE7_DATABASE_AUDIT.sql` checks tables, RLS flags and application RPC privileges. Still verify isolation with two student accounts.
- **Documentation:** production deployment, incident/rollback operations, academic demonstration, formal Phase 7 signoff.
- **Added unit tests:** validates environment configuration, project URL, publishable key and release security header configuration.

## Requirements

- Windows 10/11 (or compatible OS), VS Code, Node.js 22 LTS or a compatible newer LTS, npm, and access to your existing Supabase project.
- Existing Phase 6 `.env.local` with the **base** URL and `sb_publishable_...` key. This ZIP never includes real credentials.
- Only a **publishable** key may be used in `NEXT_PUBLIC_` variables; never use a `sb_secret_` or service-role key.

## Upgrade Phase 6 → Phase 7 on Windows

1. Stop the old GymPulse process (`Ctrl + C`). **Do not delete your Supabase project, data, or migrations.**
2. Download and extract `GymPulse_Phase7_Release_Candidate.zip`. In VS Code open its inner `gympulse` folder containing `package.json`.
3. Copy your existing `.env.local` from the working Phase 6 folder to the Phase 7 root (alongside `package.json`). Do not copy this file into GitHub or screenshots.
4. In the new VS Code terminal, run **one command at a time**:

   ```powershell
   Test-Path package.json
   npm install
   npm run scaffold-check
   npm run test:unit
   npm run typecheck
   npm run lint
   npm run release:check
   npm run build
   ```

5. **Verify actual release build**: Run `npm run start` and leave it running. In a second VS Code terminal in the same folder, run `npm run test:smoke`. This checks basic HTTP behavior against `http://localhost:3000`.
6. If everything passes, stop `npm run start` and use `npm run dev` for continued development. Do not run dev and start on the same port concurrently.
7. Test `/dashboard`, `/workouts`, `/goals`, `/progress`, `/reports` with your existing student account and completed sample records. Make sure create/edit/delete and goal calculations still work.

The `release:check` script **intentionally fails** if `.env.local` is not present or contains invalid placeholders. This is a local prerequisite check, not a live Supabase check.

## Production deployment

Read **`docs/DEPLOYMENT_VERCEL.md`** for a step-by-step GitHub → Vercel → Supabase URL/SMTP/redirect process. The production redirect URL must use your exact HTTPS domain and must be allowed in Supabase Authentication. Vercel must receive the base `NEXT_PUBLIC_SUPABASE_URL` and the publishable key as production environment variables. These are embedded in the client at build time. Never use production secret keys in the web client.

A production deployment has **not been performed here**. Complete `tests/PHASE7_ACCEPTANCE.md` before declaring the project released.

## Functional system modules (from Phases 3–6)

- Public landing page, student registration, login/logout, email confirmation, password recovery, private profile.
- Authenticated workout creation, editing, deletion, exercises, completed sets, reps, weights and notes.
- Dashboard with real Supabase statistics, eight-week frequency/volume charts and recent sessions.
- Workout search and date filters, training insights, exercise-level personal records and progress charts.
- Fitness goals with live workout-driven calculations and best-effort historical progress snapshots.
- Date-range reports and CSV export protected by authenticated account access and RLS.
- Same-origin write protection, failure states, paginated workout history, verified-session server operations.

## Testing and limitations

**Executed in the artifact workspace**: 23 Node-native unit tests passed and source syntax/local import checks passed. Archive integrity is checked before delivery. No actual live Supabase connectivity or two-account RLS test can be executed without your project credentials and test accounts. npm registry is unreachable in this workspace, so full Next.js typecheck, lint and production build could not complete here. Their commands are supplied above for your Windows machine.

Required tests before real student deployment: complete `tests/PHASE7_ACCEPTANCE.md`, verify all RLS tables and account B isolation, confirm real email delivery or document a controlled demo limitation, run a production build, check responsive/keyboard UI, test live URLs and HTTPS security headers. A self-reported university field does not prove official Batangas State University enrollment.

## Project guides

- `docs/DEPLOYMENT_VERCEL.md` — build, source backup, Vercel production, Supabase auth, SMTP, rollback.
- `docs/ACADEMIC_DEMO.md` — presentation scenario, networking explanation, expected questions and evidence.
- `tests/PHASE7_ACCEPTANCE.md` — formal release/academic acceptance checklist with GO/NO-GO field.
- `tests/PHASE7_DATABASE_AUDIT.sql` — read-only Supabase RLS and RPC privilege audit.
- `tests/PHASE6_ACCEPTANCE.md` — underlying data integration/security tests.

## Relevant official documentation (checked November 2026)

- Next.js deployment: https://nextjs.org/docs/app/getting-started/deploying
- Next.js public env variables: https://nextjs.org/docs/app/guides/environment-variables
- Vercel environments: https://vercel.com/docs/deployments/environments
- Supabase auth redirect allow lists: https://supabase.com/docs/guides/auth/redirect-urls
- Supabase custom SMTP: https://supabase.com/docs/guides/auth/auth-smtp
- Supabase production security checklist: https://supabase.com/docs/guides/security/production-checklist


## Phase 7.1: Anonymous dashboard smoke-test fix

The application now verifies claims in Next.js `src/proxy.ts` / `src/lib/supabase/proxy.ts` before rendering workspace routes. Unauthenticated requests to `/dashboard`, `/workouts`, `/goals`, `/insights`, `/progress`, `/reports`, and `/profile` return HTTP 307 to `/login`. If Supabase is not configured, workspace requests redirect to `/setup`.

This is an additional early redirect, **not a replacement** for the existing `requireUser()` server-layout checks and Supabase RLS. It addresses `FAIL Anonymous dashboard redirects: 200` in `npm run test:smoke`; a streamed Server Component redirect can have HTTP status 200 even though the browser navigates away.

To use: extract this updated project into a fresh folder, copy your existing `.env.local` into it, run `npm install`, `npm run test:unit`, `npm run typecheck`, `npm run lint`, `npm run build`, and then `npm run start` followed by `npm run test:smoke` **in a second terminal**. Stop old servers before starting the new build. No database migration is needed. Confirm two-account isolation before production release.

## Glass UI + Motion UX refresh (November 21, 2026)

This archive builds on the **Phase 7 Smoke Fix** release candidate. It includes the same PostgreSQL migrations, Supabase integration, account flows, workout CRUD, goals, progress, reports and API routes. It does **not** include `.env.local` and does **not** require any new database migrations.

### Design improvements

- Refined midnight navy glass design system: frosted backgrounds, ambient gradients, layered borders and high-contrast text.
- Redesigned student workspace sidebar and top bar, with animated selection, mobile overlay and an accessible collapsed sidebar.
- Dashboard hero, animated metric surfaces, goal progress bars, chart-selector transitions and responsive layout refinements.
- Landing page now reflects available functionality instead of outdated Phase 3 previews; visual preview does not invent user metrics.
- Split-panel authentication layout on wide screens, compact form on mobile.
- Animated workout-journal filtering with smooth layout changes.
- Reduced-motion support via MotionConfig, useReducedMotion and CSS media query. All meaningful actions remain standard buttons and links.

**Dependencies:** The existing `motion` package is already present in `package.json`; run `npm install` in this updated project folder. The code keeps Next.js App Router server components for data retrieval and isolates interactive animation in client components.

### Windows upgrade from Phase 7 Smoke Fix

1. Stop the old development server (`Ctrl + C`) and extract the new ZIP into a separate directory.
2. Copy your own `.env.local` from the old `gympulse` root to the new `gympulse` root. **Never share this file.**
3. Open the new inner `gympulse` folder containing `package.json` in VS Code.
4. Run one command at a time:

   ```powershell
   npm install
   npm run scaffold-check
   npm run test:unit
   npm run typecheck
   npm run lint
   npm run build
   ```

5. Fix any errors before running `npm run start` (production) or `npm run dev` (development). Do not run both at once on port 3000.
6. For production smoke checks, run `npm run start`, then in a second terminal `npm run test:smoke`.
7. Validate mobile navigation, sidebar collapse, login, workout CRUD, goal changes, chart tabs and CSV report downloads against your own Supabase project. Turn on OS reduced-motion mode and verify content remains readable.

### Verification limits

Static TypeScript/TSX parsing, local import resolution and Node-native unit tests can be run in this workspace. **An npm production build and live Supabase tests cannot be certified here because network access to the npm registry and your Supabase account is unavailable.** Treat this as a tested source update awaiting full Windows build and live acceptance checks, **not a guarantee of zero runtime issues or a production release**.

---

## Video-referenced Mint Glass / Motion UI edition

This project includes the reference-video-inspired green-glass student workspace and additional functional interactions:

- Mint animated sidebar selection and blurred route entrances
- Searchable navigation (`Ctrl/⌘+K` or `/`), all results pointing to working routes
- Swipeable athlete-card deck (latest saved workout, total volume, and personal best)
- Animated workout trends using real private database records
- Live, authenticated Supabase connection diagnostics in the sidebar and top bar

These are UI enhancements, **not a database reset**. Your three existing migrations, Row Level Security policies, authentication proxy, and API handlers remain preserved.

See [`docs/VIDEO_UI_NETWORK_INTEGRATION.md`](docs/VIDEO_UI_NETWORK_INTEGRATION.md) for the video-analysis mapping, networking architecture, accessibility features, and acceptance tests. Copy your existing `.env.local` into the extracted inner `gympulse` directory before running any npm commands.

## IT 314 / Network Technology edition (2026 rubric-specific)

**IMPORTANT:** The IT 314 rubric names Express.js explicitly. This edition adds a *real Express 5 backend* as a separate Node.js service and a private `/network` diagnostics page to demonstrate client-server HTTP communication, connection failure handling, authenticated JWT validation, RLS, and live HTTP response timings. The existing workout / goal / report APIs and Supabase migrations were not reset.

- `docs/IT314_NT_RUBRIC_GUIDE.md` — full 100-point rubric mapping, per-part explanations, Taglish defense scripts and network architecture.
- `tests/IT314_NT_ACCEPTANCE.md` — actual go/no-go evidence list.
- `network-api/server.mjs` — Express 5 backend on localhost port 4100.
- `src/app/(workspace)/network/page.tsx` — authenticated Network Diagnostics page.
- `npm run dev:network` — start Express in one terminal (Node 22 reads `.env.local`).
- `npm run dev` — start Next.js on localhost:3000 in a separate terminal.
- `npm run test:network` — read-only HTTP smoke tests (requires both servers).

Add `NETWORK_API_ORIGIN=http://127.0.0.1:4100` and `NETWORK_API_PORT=4100` to `.env.local`, then restart Next.js. **Do not put your secret key in browser variables**. For Vercel deployment the Express server needs its own hosted HTTPS address; configure `NETWORK_API_ORIGIN` accordingly. A standalone Express service isn't automatically deployed with the Vercel Next.js website.
