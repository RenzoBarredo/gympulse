-- Aggregate all authenticated user's completed sessions, not only paginated result sets.
create or replace function public.my_workout_stats()
returns table(total_workouts bigint, weekly_workouts bigint, training_volume numeric)
language sql stable security invoker set search_path = '' as $$
  select
    (select count(*) from public.workouts w where w.user_id = auth.uid() and w.status = 'completed'),
    (select count(*) from public.workouts w
      where w.user_id = auth.uid() and w.status = 'completed'
      and w.workout_date >= (
        (now() at time zone 'Asia/Manila')::date -
        (extract(isodow from (now() at time zone 'Asia/Manila'))::int - 1)
      )
    ),
    (select coalesce(sum(s.weight_kg * s.reps), 0)
      from public.workout_sets s
      join public.workout_exercises e on e.id = s.workout_exercise_id
      join public.workouts w on w.id = e.workout_id
      where w.user_id = auth.uid() and w.status = 'completed' and s.is_completed);
$$;
revoke all on function public.my_workout_stats() from public, anon;
grant execute on function public.my_workout_stats() to authenticated;
