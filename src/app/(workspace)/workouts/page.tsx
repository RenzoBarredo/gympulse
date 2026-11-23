import Link from 'next/link';
import { Plus } from 'lucide-react';
import { requireUser } from '@/lib/supabase/auth';
import type { WorkoutRow } from '@/features/workouts/types';
import { listUserWorkouts } from '@/features/workouts/queries';
import { WorkoutJournal } from '@/features/workouts/workout-journal';
export const dynamic = 'force-dynamic';
export default async function WorkoutsPage() {
  const { supabase, userId } = await requireUser();
  const workouts: WorkoutRow[] = [];
  let failure = '';
  try { workouts.push(...await listUserWorkouts(supabase, userId)); }
  catch (error) { failure = error instanceof Error ? error.message : 'Unable to load workout journal'; }
  return <div className="space-y-7"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Your workout journal</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">My workouts<span className="text-primary">.</span></h1><p className="mt-3 text-sm text-muted-foreground">Search, review, edit or delete saved training sessions.</p></div><Link href="/workouts/new" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-[#10200b]"><Plus className="size-4"/> Log workout</Link></div>{failure&&<p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200">Could not load your full workout journal: {failure}</p>}<WorkoutJournal workouts={workouts}/></div>;
}
