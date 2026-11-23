# GymPulse — Phase 7 Vercel Deployment Guide

**Purpose:** Deploy the existing working Next.js + Supabase GymPulse code while preserving accounts, RLS policies and workout data. **No database reset and no new SQL migration.** This procedure is not proof of production readiness; complete `tests/PHASE7_ACCEPTANCE.md` first.

## 1. Prepare the current project on Windows

1. Stop the development server with `Ctrl + C`. Open the inner `gympulse` folder containing `package.json` in VS Code.
2. Keep your `.env.local` there; never commit or paste credentials in chat. The **public** key is `sb_publishable_...`, never `sb_secret_...` or a service role key.
3. Use Node.js 22 LTS or a compatible newer LTS. In PowerShell:

   ```powershell
   npm install
   npm run scaffold-check
   npm run test:unit
   npm run typecheck
   npm run lint
   npm run release:check
   npm run build
   npm run start
   ```

4. While `npm run start` is running, open another terminal in the same folder and run `npm run test:smoke`. The non-destructive smoke script checks public pages, anonymous access restrictions and response headers. It does not verify authenticated behavior or RLS.
5. If a command fails, stop and fix the underlying issue. Do not report a successful build until it actually passes.

## 2. Back up and publish the source

- Copy the working project folder as a local backup without distributing `.env.local`. Your data remains in the existing Supabase project, not the ZIP.
- Create a **private** GitHub repository for the source. Ensure `.env.local`, `.env.*`, `node_modules`, `.next` and `.vercel` are excluded by `.gitignore`.
- Use Git in VS Code or GitHub Desktop to commit the source and push to GitHub. Before pushing, inspect `git status` and `git diff --cached --name-only` to ensure credentials and personal user data are absent.
- Choose a known good commit or git tag to support rollback.

## 3. Import the repo to Vercel

1. Sign in at https://vercel.com/ and create a new project from that private GitHub repository.
2. Use the **Next.js** framework preset. Set Root Directory to the directory containing `package.json` (`gympulse` if the repository has an outer folder, otherwise repository root).
3. In **Environment Variables** for Production, add:

   | Name | Value |
   | ---- | ----- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR_PROJECT_REF.supabase.co` (base URL only) |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your existing `sb_publishable_...` key |

   `NEXT_PUBLIC_SITE_URL` is optional in this project, and does **not** replace Supabase Auth's Site URL setting.
4. Do **not** add secret, service-role or database password values to client-facing variables. A Vercel deployment must be rebuilt when changing `NEXT_PUBLIC_` variables, since these are embedded during Next.js build.
5. Deploy. Open the exact HTTPS domain assigned by Vercel. Do not claim success until Vercel reports a completed deployment and its pages actually load.

## 4. Configure Supabase for the production URL

1. Supabase Dashboard → Authentication → URL Configuration.
2. Set the **Site URL** to your exact production origin, for example `https://YOUR-PROJECT.vercel.app`.
3. Add a production Redirect URL for auth confirmation/recovery, e.g. `https://YOUR-PROJECT.vercel.app/**`. Keep `http://localhost:3000/**` only if you still need local development. Use an exact domain rather than a broad `*.vercel.app` wildcard for production.
4. Verify Auth email confirmation and recovery templates point to the application routes as implemented in `src/app/auth/confirm/route.ts` or the callback URL route. For custom token-hash templates, the confirmation link is `${SITE_URL}/auth/confirm?token_hash=...&type=email`; the reset link uses `type=recovery`. Send a real test email and verify it lands on the actual HTTPS domain.
5. Supabase's default mailer is intended for testing; configure **Custom SMTP** and an approved sender for real users. If this is an academic demo only, document the limitation and don't promise deliverability.
6. Supabase's seven tables, RLS policies, existing data, and the three Phase 3 migrations are **already present**. Do not rerun migration files on an existing project.

## 5. Verify the live deployment

- Log in with test account A and visit `/api/health`. The signed-in response should include `auth: authenticated`, `database: reachable`, `schema: ready`.
- In PowerShell set the live smoke-test base URL, run the tests, and remove the temporary shell variable:

  ```powershell
  $env:GYMPULSE_BASE_URL = 'https://YOUR-REAL-VERCEL-DOMAIN'
  npm run test:smoke
  Remove-Item Env:GYMPULSE_BASE_URL
  ```

- Test profile update, creating/editing/deleting a disposable workout, goal recalculation, exercise progress and CSV export.
- Sign in on another device with account A and confirm cross-device data persistence.
- Use account B to try viewing account A's private workout/goal records and exports. Verify access is denied before real student deployment.
- Test logout, password reset, email confirmation, dashboard authorization, mobile responsiveness and error states.
- Use `tests/PHASE7_DATABASE_AUDIT.sql` **read-only** to check RLS and function privileges. SQL existence checks do not replace actual isolation tests.

## 6. Operations, incidents and rollback

- Vercel supports redeploying an earlier known-good deployment or commit. If a release has a regression, revert to the last working code. Keep in mind source rollback does **not** automatically undo Supabase database schema/data changes.
- Enable backups appropriate to your Supabase plan before changing schemas. Review auth logs, database storage and quota. Never export real student data into a public repository.
- Collect bug details with timestamps, affected URL, browser, and redacted error trace. For privacy/security incidents, disable access if necessary and investigate account isolation before restoring service.
- Check Supabase availability and email quotas. Free-tier infrastructure may have project-pausing or resource limits and is not guaranteed to meet institutional production SLAs.
- For an academic prototype use invented student identities and clearly marked demo data; don't claim university-affiliated identity verification unless it exists.

## Documentation checked (November 2026)

- https://nextjs.org/docs/app/getting-started/deploying
- https://nextjs.org/docs/app/guides/environment-variables
- https://vercel.com/docs/frameworks/full-stack/nextjs
- https://vercel.com/docs/environment-variables
- https://supabase.com/docs/guides/auth/redirect-urls
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/security/production-checklist

### November 2026 glass UI refresh

The UI refresh uses the already-declared `motion` dependency in the client layer. No new SQL migrations or Supabase keys are required. Deploy only after `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:smoke` and authenticated cross-account acceptance tests pass. Test browser `prefers-reduced-motion` and mobile menu functionality as part of accessibility verification.
