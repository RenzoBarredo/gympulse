import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireUser } from '@/lib/supabase/auth';
import { WorkoutForm } from '@/features/workouts/workout-form';
import type { CatalogExercise } from '@/features/workouts/types';
export default async function NewWorkoutPage() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from('exercises').select('id,name,muscle_group').order('name');
  return <div className="mx-auto max-w-4xl"><Link href="/workouts" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-white"><ArrowLeft className="size-4"/> All workouts</Link><p className="mt-8 text-xs font-bold uppercase tracking-[.16em] text-primary">Training journal</p><h1 className="mt-2 text-3xl font-bold text-white">Log a workout</h1><p className="mb-8 mt-3 text-sm text-muted-foreground">Add each exercise and its completed sets. Leaving weight blank is allowed for bodyweight training.</p>{error ? <p role="alert" className="rounded-xl border border-red-400/30 p-4 text-red-300">Exercise catalog unavailable: {error.message}</p> : !data?.length ? <p className="rounded-xl border border-white/15 p-4 text-sm">No exercises found. Run the seed migration in Supabase SQL Editor.</p> : <WorkoutForm exercises={data as CatalogExercise[]}/>}</div>;
}
