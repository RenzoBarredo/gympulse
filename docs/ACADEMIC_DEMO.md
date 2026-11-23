# GymPulse — Academic Demo & Final Project Readiness

## 1. Project identity

**GymPulse: A Web-Based Workout Progress and Fitness Goal Monitoring System for Student Gym-Goers at Batangas State University**

The platform is for **student gym-goers** to track their individual training, not a gym attendance or physical-access control system. A student-supplied university field does not establish verified enrollment.

## 2. System problem and scope

Students using notebooks or scattered apps may have difficulty comparing past exercises, monitoring workout consistency and checking quantitative progress against goals. GymPulse provides one account-based online workspace to record workouts and review training data. Its data quality depends on accurate user entry.

**Actual networking:** Browser (HTTPS) → Next.js App Router/server/API → Supabase Auth + REST/PostgreSQL (RLS). A student can sign in on two devices and retrieve the same cloud-stored records. LocalStorage is not the system of record.

## 3. 8–12-minute demonstration sequence

| Segment | Action | What the panel should observe |
| --- | --- | --- |
| 1 | Open landing page / explain scope | Students, workouts, personal fitness goals |
| 2 | Login as synthetic test student A | Protected dashboard and user identity |
| 3 | Create a completed workout with 2 exercises, sets/reps/weights | Data submitted and persisted in Supabase |
| 4 | Show dashboard + insights | Workout count, weekly metrics, training volume updated |
| 5 | Edit one set and save | Progress and volume recompute; refresh confirms persistence |
| 6 | Add a strength/consistency goal | Goal reflects recorded data, not manually fabricated statistics |
| 7 | Open Exercise Progress and Reports | Per-exercise trends, date filtering and CSV export |
| 8 | Login as synthetic test student B | No access to A's private workout/goal records |
| 9 | Explain RLS + API network calls | Database protection and authenticated access |
| 10 | Describe limitations and future improvements | Reasoned project scope, verified vs not verified features |

## 4. Technical discussion prompts

**Why web-based and networking-aligned?** A browser client communicates with authenticated cloud APIs over HTTPS; records persist centrally and sync across devices on login/refresh.

**Why relational PostgreSQL?** Workouts, exercise entries, individual sets and measurable goals form one-to-many relationships. Foreign keys enforce referential integrity; RLS provides per-user data isolation.

**How does training volume work?** Completed sets contribute `weight_kg × reps`. Unweighted bodyweight sets are logged but do not invent an external load.

**How is goal progress kept accurate after editing or deletion?** The current progress is recalculated from recorded completed workouts instead of depending only on increments. Optional historical snapshots do not override live results.

**How does the app protect privacy?** Supabase session verification and RLS, server-side account-scoped queries, same-origin checks for write requests. Demonstrate with two real test accounts; policy names alone are not proof.

**What is not included?** AI prescriptions, wearable sensor or IoT integration, workout recommendations based on clinical judgement, physical gym entry/exit systems, and official university identity verification. Do not claim them during defense.

## 5. Evidence to collect

- Screenshots of each major working page (without real personal info)
- `npm run build` success and unit/smoke results (dates, machine, browser)
- RLS SQL audit summary (read-only) and two-account privacy test results
- Cross-device persistence and workout create/edit/delete behavior
- Production HTTPS deployment URL (only once live) and Supabase Auth redirect results
- Known limitations, measured bugs and change log

Keep `tests/PHASE7_ACCEPTANCE.md` as the formal signoff document. Do not claim all phases are verified until live tests actually pass.
