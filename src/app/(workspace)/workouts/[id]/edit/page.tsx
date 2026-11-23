import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireUser } from '@/lib/supabase/auth';
import { workoutSelect, type WorkoutRow, type WorkoutInput, type CatalogExercise } from '@/features/workouts/types';
import { WorkoutForm } from '@/features/workouts/workout-form';
export default async function EditWorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, userId } = await requireUser();
  const [{ data: record, error }, { data: exercises }] = await Promise.all([
    supabase.from('workouts').select(workoutSelect).eq('user_id',userId).eq('id',id).maybeSingle(),
    supabase.from('exercises').select('id,name,muscle_group').order('name'),
  ]);
  if (error || !record) notFound();
  const workout = record as unknown as WorkoutRow;
  const initial: WorkoutInput = { workout_date: workout.workout_date, notes: workout.notes, entries: workout.workout_exercises.sort((a,b)=>a.position-b.position).map(entry=>({ exercise_id:entry.exercise_id, sets:entry.workout_sets.sort((a,b)=>a.set_number-b.set_number).map(s=>({reps:s.reps,weight_kg:s.weight_kg})) })) };
  return <div className="mx-auto max-w-4xl"><Link href="/workouts" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-white"><ArrowLeft className="size-4"/> My workouts</Link><p className="mt-8 text-xs font-bold uppercase tracking-[.16em] text-primary">Training journal</p><h1 className="mb-8 mt-2 text-3xl font-bold text-white">Edit workout</h1><WorkoutForm workoutId={id} initial={initial} exercises={(exercises || []) as CatalogExercise[]}/></div>;
}
