import type { WorkoutRow } from '../workouts/types';

export type PerformanceEntry = { workoutId: string; date: string; weight: number; volume: number; maxReps: number; completedSets: number };
export type ExerciseProgress = { id: number; name: string; records: PerformanceEntry[]; topWeight: number; topReps: number; totalVolume: number; sessions: number; latestWeight: number; previousWeight: number | null };

/** All-time records from all completed exercise entries; no 8-week approximation. */
export function buildExerciseProgress(workouts: WorkoutRow[], today: string): ExerciseProgress[] {
  const map = new Map<number, ExerciseProgress>();
  for (const workout of workouts) {
    if (workout.status !== 'completed' || workout.workout_date > today) continue;
    for (const exercise of workout.workout_exercises) {
      const sets = exercise.workout_sets.filter(s=>s.is_completed);
      if (!sets.length) continue;
      const weight = Math.max(0,...sets.map(s=>Number(s.weight_kg??0)));
      const volume = sets.reduce((total,s)=>total + Number(s.weight_kg??0)*s.reps, 0);
      const maxReps = Math.max(...sets.map(s=>s.reps));
      const prev = map.get(exercise.exercise_id) ?? { id: exercise.exercise_id,
        name: exercise.exercises?.name || 'Exercise', records: [], topWeight: 0, topReps: 0,
        totalVolume: 0, sessions: 0, latestWeight: 0, previousWeight: null };
      prev.records.push({ workoutId: workout.id, date: workout.workout_date, weight, volume, maxReps, completedSets: sets.length });
      prev.topWeight = Math.max(prev.topWeight, weight);
      prev.topReps = Math.max(prev.topReps, maxReps);
      prev.totalVolume += volume;
      prev.sessions += 1;
      map.set(exercise.exercise_id, prev);
    }
  }
  return [...map.values()].map(item=>{
    item.records.sort((a,b)=>a.date.localeCompare(b.date)||a.workoutId.localeCompare(b.workoutId));
    item.latestWeight = item.records.at(-1)?.weight ?? 0;
    item.previousWeight = item.records.length > 1 ? item.records.at(-2)!.weight : null;
    return item;
  }).sort((a,b)=>b.sessions-a.sessions || a.name.localeCompare(b.name));
}
