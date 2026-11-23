import { dateOrdinal } from '../analytics/metrics.ts';
import type { WorkoutRow } from '../workouts/types';

export type GoalMetric = 'workout_count' | 'weekly_workouts' | 'max_weight' | 'training_volume';
export type GoalStatus = 'active' | 'completed' | 'cancelled';
export type FitnessGoal = {
  id: string;
  user_id: string;
  title: string;
  metric: GoalMetric;
  exercise_id: number | null;
  baseline_value: number | string;
  target_value: number | string;
  start_date: string;
  target_date: string | null;
  status: GoalStatus;
  created_at: string;
  exercises?: { name: string } | null;
};
export type GoalView = FitnessGoal & {
  current: number;
  percentage: number;
  effectiveStatus: 'active' | 'completed' | 'overdue' | 'cancelled' | 'achieved_this_week';
};

export const metricLabel: Record<GoalMetric, string> = {
  workout_count: 'Completed workouts',
  weekly_workouts: 'Sessions this week',
  max_weight: 'Heaviest weight',
  training_volume: 'Training volume',
};
export function metricUnit(metric: GoalMetric) {
  return metric === 'training_volume' || metric === 'max_weight' ? 'kg' : 'sessions';
}

/** Derives the *current* truth from workout rows. Deletes and edits never leave stale progress. */
export function calculateGoal(goal: FitnessGoal, workouts: WorkoutRow[], today: string): GoalView {
  const baseline = Number(goal.baseline_value);
  const target = Number(goal.target_value);
  const todayOrdinal = dateOrdinal(today);
  const mondayOrdinal = todayOrdinal - (new Date(todayOrdinal * 86400000).getUTCDay() + 6) % 7;
  const monday = new Date(mondayOrdinal * 86400000).toISOString().slice(0, 10);
  const first = goal.metric === 'weekly_workouts' && goal.start_date < monday ? monday : goal.start_date;
  const relevant = workouts.filter(w => w.status === 'completed' && w.workout_date >= first && w.workout_date <= today);
  let current = 0;
  if (goal.metric === 'workout_count' || goal.metric === 'weekly_workouts') {
    current = relevant.length;
  } else {
    for (const workout of relevant) {
      for (const exercise of workout.workout_exercises) {
        if (goal.exercise_id !== null && goal.exercise_id !== exercise.exercise_id) continue;
        for (const set of exercise.workout_sets) {
          if (!set.is_completed) continue;
          const weight = Number(set.weight_kg ?? 0);
          if (goal.metric === 'max_weight') current = Math.max(current, weight);
          else current += weight * set.reps;
        }
      }
    }
  }
  const percentage = Math.round(Math.max(0, Math.min(100, ((current - baseline) / (target - baseline)) * 100)) * 100) / 100;
  let effectiveStatus: GoalView['effectiveStatus'] = 'active';
  if (goal.status === 'cancelled') effectiveStatus = 'cancelled';
  else if (current >= target) effectiveStatus = goal.metric === 'weekly_workouts' ? 'achieved_this_week' : 'completed';
  else if (goal.target_date && today > goal.target_date) effectiveStatus = 'overdue';
  return { ...goal, current: Math.round(current * 100) / 100, percentage, effectiveStatus };
}
