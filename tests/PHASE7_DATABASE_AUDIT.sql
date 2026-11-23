-- READ-ONLY Supabase SQL Editor audit. It does NOT prove owner isolation.
-- Run this on the existing GymPulse project; do NOT re-run migrations.
WITH expected(name) AS (
  VALUES ('profiles'), ('exercises'), ('workouts'), ('workout_exercises'),
         ('workout_sets'), ('fitness_goals'), ('goal_progress')
)
SELECT e.name AS table_name,
       CASE WHEN c.oid IS NULL THEN 'MISSING' ELSE 'PRESENT' END AS table_status,
       CASE WHEN c.oid IS NULL THEN 'N/A' WHEN c.relrowsecurity THEN 'ENABLED' ELSE 'DISABLED' END AS rls_status,
       (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = e.name) AS policy_count
FROM expected e
LEFT JOIN pg_namespace n ON n.nspname = 'public'
LEFT JOIN pg_class c ON c.relnamespace = n.oid AND c.relname = e.name AND c.relkind IN ('r','p')
ORDER BY e.name;

-- Also inspect invoker/definer privileges of application functions. Expected
-- `save_workout` and `my_workout_stats` should NOT be SECURITY DEFINER.
SELECT p.proname AS function_name,
       CASE WHEN p.prosecdef THEN 'DEFINER — REVIEW' ELSE 'INVOKER' END AS execution_mode,
       has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_can_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') AS authenticated_can_execute
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.proname IN ('save_workout','my_workout_stats')
ORDER BY p.proname;

-- IMPORTANT: Supabase SQL Editor runs with an elevated role. These results
-- do NOT replace a two-student RLS test using real authenticated sessions.
