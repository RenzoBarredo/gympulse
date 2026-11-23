import { updateGoalSnapshots } from '@/features/goals/snapshots';
import { NextResponse } from 'next/server';
import { authenticatedRequest } from '@/features/goals/api-utils';
import { workoutSchema } from '@/features/workouts/validation';

export async function POST(request: Request) {
  const auth = await authenticatedRequest(request);
  if (!auth.ok) return auth.response;
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const parsed = workoutSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: 'Check your workout date, exercises, sets, reps, and weights.', details: parsed.error.issues }, { status: 400 });
  const { supabase, userId } = auth;
  const { data, error } = await supabase.rpc('save_workout', {
    p_workout_date: parsed.data.workout_date,
    p_notes: parsed.data.notes,
    p_entries: parsed.data.entries,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  let goalWarning: string | undefined;
  try { await updateGoalSnapshots(supabase, userId); } catch (e) { goalWarning = e instanceof Error ? e.message : 'Goal snapshot refresh failed'; }
  return NextResponse.json({ id: data, goalWarning }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}
