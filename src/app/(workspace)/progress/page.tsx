import { requireUser } from '@/lib/supabase/auth';
import { listUserWorkouts } from '@/features/workouts/queries';
import { manilaToday } from '@/features/analytics/metrics';
import { buildExerciseProgress } from '@/features/analytics/progression';
import { ProgressTracker } from '@/features/analytics/progress-tracker';

export const dynamic = 'force-dynamic';
export default async function ProgressPage() {
  const { supabase, userId } = await requireUser();
  try {
    const workouts = await listUserWorkouts(supabase, userId, { completed: true });
    const progress = buildExerciseProgress(workouts, manilaToday());
    return <div className="space-y-7"><div><p className="eyebrow">Personal performance</p><h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Exercise progress<span className="text-primary">.</span></h1><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Track all-time strength records, training volume, and set-level performance history from your own workouts.</p></div><ProgressTracker exercises={progress}/></div>;
  } catch (e) {
    return <div role="alert" className="rounded-xl border border-red-400/25 bg-red-400/10 p-5 text-sm text-red-300">Cannot load full performance history: {e instanceof Error ? e.message : 'Unknown error'}. No partial records are being displayed.</div>;
  }
}
