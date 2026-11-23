# GymPulse — IT 314 Web Systems and Technologies / Network Technology rubric guide

**Source of grading:** IT-314_-Final-Project-Rubrics_2026.pdf, Batangas State University, two pages. This is an implementation/evidence checklist, **not a claimed faculty score**. The original rubric explicitly names **Node.js + Express.js**, so the NT edition adds a genuine Express HTTP backend instead of claiming that Next.js alone meets that requirement.

## Architecture in one line

Student browser --same-origin HTTP(S)--> Next.js --HTTP reverse proxy--> **Node.js / Express** --HTTPS REST with publishable key + optional verified student JWT--> Supabase Auth / PostgreSQL with RLS.

The main workout/goal/report operations **still use the existing secured Next.js APIs + Supabase**. The Express integration is a separate demonstrable network gateway and does not replace a proven working CRUD implementation merely to satisfy grading.

## Rubric audit and demonstration evidence

| Category | Points | Actual supporting features | Required evidence before claiming complete |
|---|---:|---|---|
| 1. Website functionality | 30 | Next.js pages, forms, Supabase-backed workout CRUD, goals, progress, real charts, Node/Express read-only network endpoints, error states | Test create/edit/delete; verify saved data on refresh; run actual Express integration smoke test; confirm errors show user-safe messages |
| 2. Design, usability, responsiveness | 20 | Mint glassmorphism, keyboard search, responsive sidebar, motion with reduced-motion support, loading/error/empty states | Test phone/tablet/desktop widths, keyboard and touch, readability, animation performance in a production build |
| 3. Creativity and innovation | 15 | Student-focused performance tracking, automatic workout-derived goal calculations, interactive graphs and network observatory | Demonstrate a real student problem and meaningful user journey, not animations alone |
| 4. Relevance to NT | 15 | Client–server topology, distinct backend services, HTTP status codes, live latency measurements, secure JWT forwarding, Supabase HTTPS and RLS, error simulation | Network tab evidence, launch two processes, stop/restart Express to demonstrate failure/recovery, authenticated/anonymous comparisons |
| 5. Development and technical implementation | 10 | React/HTML, CSS/Tailwind, TS/JS, **Node.js/Express 5**, Next.js API, PostgreSQL, validation, organized features and docs | Explain roles of server and client, code structure; show Express source, npm scripts, protected route and data retrieval |
| 6. Presentation and demonstration | 10 | Runnable walkthrough and NT demo below | All group members speak; show real flow and answers to networking/security questions |

### Exact rubric sub-points

**1. Website functionality (30):** frontend 8, backend 8, data/API handling 6, features work 5, error handling 3.

**2. Design/usability/responsiveness (20):** visual/UI 5, navigation/usability 5, responsiveness 5, readability/consistency 5.

**3. Creativity (15):** originality 5, innovative features 5, modern technologies 5.

**4. NT relevance (15):** alignment 5, real-world relevance 5, appropriate track concepts 5.

**5. Technical implementation (10):** proper HTML/CSS/JS/TS 2, **Node.js and Express.js 3**, organization 2, database/API 2, documentation 1.

**6. Presentation (10):** explanation 2, actual demo 3, member participation 2, professionalism 1, Q&A 2.

## Setup on Windows (same existing database)

Use the already-configured `.env.local` from your old GymPulse. Copy it into the new inner `gympulse` folder. Do not expose its contents. Add these **server-only local settings**:

```
NETWORK_API_ORIGIN=http://127.0.0.1:4100
NETWORK_API_PORT=4100
```

Run:

**Terminal A — Express backend**

```
npm install
npm run dev:network
```

**Terminal B — Next.js frontend**

```
npm run dev
```

Open `http://localhost:3000/network`, click **Test connection**, observe the real measured HTTP statuses and latency. A new authenticated user's workout count will be 0 if no records were saved. A 24-exercise library is expected only if you previously seeded the same Supabase project. Don't fake or hardcode either number.

**Terminal C — read-only API smoke check**

```
npm run test:network
npm run test:smoke
```

The first test requires both services and a working Supabase project; it intentionally checks anonymous denial for private data. The second checks core anonymous route protection.

## NT demonstrations to show the panel

1. **Architecture:** Explain browser -> Next.js -> Express -> Supabase/PostgreSQL. Next.js forwards `/api/nt/...` to Express on port 4100. The browser stays on the same host, so the integration avoids unnecessary cross-origin requests.
2. **OSI/TCP/IP:** HTTP is an application-layer protocol; local HTTP communicates between two server processes; external Supabase is contacted via HTTPS (TLS over TCP/IP). DNS resolves `*.supabase.co` when contacting the hosted service.
3. **API integration:** Visit `/network` and show `HTTP 200`, timing, actual public exercise count, and private workout count. Open browser Developer Tools -> Network to show the actual requests.
4. **Authentication:** Anonymous `/api/nt/account` **and** `/api/nt/exercises` return `401` (the exercise table is not anonymous-readable). When logged in, the Next.js server sends an access token to Express; Express verifies it against Supabase Auth; database RLS ensures each user sees only their workouts.
5. **Failure handling:** Stop Terminal A (Express). Press Test connection. The Express checks must show unavailable or error, not a fake green status. Start Express again and demonstrate recovery.
6. **Security:** Show `X-Request-ID`, no sensitive keys in client code, `Cache-Control: no-store`, RLS audit SQL and two-account isolation tests. Don't claim penetration testing, encryption beyond TLS, or actual traffic throughput figures without evidence.
7. **Multi-device:** Use two browsers/devices with the same logged-in account and see saved workouts (after authenticated sign-in). Verify second account does not see the first account's records.

## Taglish defense explanation per part

**Problem / purpose:** "GymPulse helps student gym-goers record their training at ma-monitor yung improvement. Hindi lang po UI; saved in PostgreSQL using Supabase ang workout data."

**Frontend:** "Next.js at React po ang frontend. Ito yung student dashboard, workout form, goals, at charts. Responsive at accessible para laptop at mobile."

**Backend:** "May dalawang API layers po. Next.js handles existing protected workout/goal routes; Express.js is our dedicated Node.js networking gateway with live HTTP diagnostics and protected data requests."

**Networking:** "Kapag nag-click ang student ng Test connection, may totoong HTTP request mula browser papuntang Next.js, ni-re-rewrite papuntang Express, tapos Express kumukuha ng actual data sa Supabase over HTTPS. May response code at measured latency, hindi fabricated status."

**Security:** "Sa private route, verified JWT muna sa Supabase Auth. Ginagamit din po namin ang PostgreSQL Row Level Security para ma-restrict ang workout rows sa account owner. May 401 response kapag walang valid session."

**Data & API:** "Workout logs have exercises and sets, at yung totals, charts, at goals ay computed from saved records. Kapag nag-edit o nag-delete, nare-refresh yung data."

**Innovation:** "Pinagsama po ang fitness analytics, personalized training goals, at network monitoring in one student-focused system."

**Demo:** "Mag-login, create workout, refresh to prove persistence, edit set, check analytics, go to Network diagnostics, show actual request timings and authorization, then simulate downtime and recovery."

## Deployment architecture / limitations

Vercel serves Next.js but does **not** automatically run the separate Express port 4100. Before calling the full NT version "production ready," deploy Express to a separately hosted Node.js service with HTTPS, set `NETWORK_API_ORIGIN=https://YOUR_EXPRESS_API_HOST` in Vercel, rebuild/redeploy Next.js, test external reachability, and protect production deployment settings. Bind the Express host to `0.0.0.0` only in the managed container where the service platform requires it; by default the local service listens only on `127.0.0.1`.

Do not call any networking, user privacy or production test "passed" until it has actually been run on your machine or deployed instance.
