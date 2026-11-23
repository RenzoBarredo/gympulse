import { requireUser } from '@/lib/supabase/auth';
import { listUserWorkouts } from '@/features/workouts/queries';
import { manilaToday } from '@/features/analytics/metrics';
import { calculateGoal, type FitnessGoal } from '@/features/goals/calculations';
import { GoalManager, type GoalExercise, type ProgressSnapshot } from '@/features/goals/goal-manager';

export const dynamic = 'force-dynamic';
export default async function GoalsPage() {
  const { supabase, userId } = await requireUser();
  const { data: goals, error: goalError } = await supabase.from('fitness_goals')
    .select('*,exercises(name)').eq('user_id', userId).order('created_at', { ascending: false });
  const { data: catalog, error: exerciseError } = await supabase.from('exercises')
    .select('id,name').order('name', { ascending: true });
  let failure = goalError?.message || exerciseError?.message || '';
  let workouts: Awaited<ReturnType<typeof listUserWorkouts>> = [];
  try { if (!failure) workouts = await listUserWorkouts(supabase, userId, { completed: true }); }
  catch(e) { failure = e instanceof Error ? e.message : 'Workout history could not be loaded'; }
  const allGoals = (goals ?? []) as unknown as FitnessGoal[];
  const views = allGoals.map(g => calculateGoal(g, workouts, manilaToday()));
  let history: ProgressSnapshot[] = [];
  if (!failure && allGoals.length) {
    const { data, error } = await supabase.from('goal_progress').select('goal_id,current_value,progress_percentage,recorded_at')
      .in('goal_id', allGoals.map(g=>g.id)).order('recorded_at', { ascending: false }).limit(500);
    if (error) failure = error.message;
    else history = ((data ?? []) as ProgressSnapshot[]).reverse();
  }
  return <div>{failure ? <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-5 text-sm text-red-300">Could not load goals safely: {failure}. Please retry after the database connection is restored.</div> :
    <GoalManager goals={views} exercises={(catalog ?? []) as GoalExercise[]} history={history} today={manilaToday()}/>}</div>;
}
