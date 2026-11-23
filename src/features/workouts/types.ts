export type TrainingSet = { reps: number; weight_kg: number | null };
export type WorkoutEntry = { exercise_id: number; sets: TrainingSet[] };
export type WorkoutInput = { workout_date: string; notes: string; entries: WorkoutEntry[] };
export type CatalogExercise = { id: number; name: string; muscle_group: string };
export type WorkoutRow = {
  id: string;
  workout_date: string;
  notes: string;
  status: string;
  workout_exercises: Array<{
    id: string;
    position: number;
    exercise_id: number;
    exercises: { name: string } | null;
    workout_sets: Array<{ id: string; set_number: number; reps: number; weight_kg: number | null; is_completed: boolean }>;
  }>;
};
export const workoutSelect = 'id,workout_date,notes,status,workout_exercises(id,position,exercise_id,exercises(name),workout_sets(id,set_number,reps,weight_kg,is_completed))';
export function workload(workout: WorkoutRow) {
  return workout.workout_exercises.reduce((outer, entry) => outer + entry.workout_sets.reduce((sum, set) =>
    sum + (set.is_completed ? Number(set.weight_kg || 0) * set.reps : 0), 0), 0);
}
export function displayDate(date: string) {
  // Date-only values must not be parsed as UTC (which can shift calendar days).
  const [year, month, day] = date.split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(year, month - 1, day));
}
