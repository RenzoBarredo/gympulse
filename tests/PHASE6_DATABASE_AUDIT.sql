-- GymPulse Phase 6: read-only database audit for Supabase SQL Editor.
-- This query does NOT change or reset any tables, users, or saved workouts.
-- The existence of policies is NOT a substitute for testing two real student accounts.
with required(table_name) as (
  values ('profiles'), ('exercises'), ('workouts'), ('workout_exercises'),
         ('workout_sets'), ('fitness_goals'), ('goal_progress')
)
select r.table_name,
       case when c.oid is null then 'MISSING' else 'present' end as table_status,
       case when c.oid is null then 'N/A'
            when c.relrowsecurity then 'ENABLED' else 'DISABLED' end as rls_status,
       (select count(*) from pg_policies p
         where p.schemaname = 'public' and p.tablename = r.table_name) as policy_count
from required r
left join pg_namespace n on n.nspname = 'public'
left join pg_class c on c.relnamespace = n.oid
 and c.relname = r.table_name and c.relkind in ('r','p')
order by r.table_name;

-- Optional second query to confirm the two expected RPCs are present.
-- Run separately in SQL Editor if desired.
select p.proname as function_name, pg_get_function_identity_arguments(p.oid) as parameters
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('save_workout','my_workout_stats')
order by p.proname;
