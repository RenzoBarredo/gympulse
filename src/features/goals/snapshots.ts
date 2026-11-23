import type { createClient } from '@/lib/supabase/server';
import { listUserWorkouts } from '@/features/workouts/queries';
import { manilaToday } from '@/features/analytics/metrics';
import { calculateGoal, type FitnessGoal } from './calculations';

type Client = Awaited<ReturnType<typeof createClient>>;

/** Best-effort progress snapshots after workout/goal mutations.
 * The UI always computes current truth from workouts; snapshots are historical only.
 * This is intentionally called after successful writes, never during ordinary GETs.
 */
export async function updateGoalSnapshots(supabase: Client, userId: string) {
  const { data, error } = await supabase.from('fitness_goals').select('*').eq('user_id', userId);
  if (error) throw new Error(error.message);
  const goals = (data ?? []) as FitnessGoal[];
  if (!goals.length) return;
  const workouts = await listUserWorkouts(supabase, userId, { completed: true });
  const today = manilaToday();
  for (const goal of goals) {
    if (goal.status === 'cancelled') continue;
    const view = calculateGoal(goal, workouts, today);
    // A weekly target is recurring: showing 'achieved this week' must not freeze next week.
    const desiredStatus = goal.metric === 'weekly_workouts' ? 'active' : view.effectiveStatus === 'completed' ? 'completed' : 'active';
    if (goal.status !== desiredStatus) {
      const { error: statusError } = await supabase.from('fitness_goals')
        .update({ status: desiredStatus }).eq('id', goal.id).eq('user_id', userId);
      if (statusError) throw new Error(statusError.message);
    }
    const { data: latest, error: readError } = await supabase.from('goal_progress')
      .select('current_value,progress_percentage').eq('goal_id', goal.id)
      .order('recorded_at', { ascending: false }).order('id', { ascending: false }).limit(1).maybeSingle();
    if (readError) throw new Error(readError.message);
    if (!latest || Number(latest.current_value) !== view.current || Number(latest.progress_percentage) !== view.percentage) {
      const { error: writeError } = await supabase.from('goal_progress')
        .insert({ goal_id: goal.id, current_value: view.current, progress_percentage: view.percentage });
      if (writeError) throw new Error(writeError.message);
    }
  }
}
