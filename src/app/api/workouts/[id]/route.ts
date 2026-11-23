import { updateGoalSnapshots } from '@/features/goals/snapshots';
import { NextResponse } from 'next/server';
import { authenticatedRequest } from '@/features/goals/api-utils';
import { workoutSchema } from '@/features/workouts/validation';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticatedRequest(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: 'Invalid workout ID' }, { status: 400 });
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const parsed = workoutSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid workout fields', details: parsed.error.issues }, { status: 400 });
  const { supabase, userId } = auth;
  const { data, error } = await supabase.rpc('save_workout', {
    p_workout_date: parsed.data.workout_date, p_notes: parsed.data.notes, p_entries: parsed.data.entries, p_workout_id: id,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  let goalWarning: string | undefined;
  try { await updateGoalSnapshots(supabase, userId); } catch (e) { goalWarning = e instanceof Error ? e.message : 'Goal snapshot refresh failed'; }
  return NextResponse.json({ id: data, goalWarning }, { headers: { 'Cache-Control': 'no-store' } });
}
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authenticatedRequest(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: 'Invalid workout ID' }, { status: 400 });
  const { supabase, userId } = auth;
  const { data, error } = await supabase.from('workouts').delete().eq('id', id).eq('user_id', userId).select('id').maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: 'Workout not found' }, { status: 404 });
  let goalWarning: string | undefined;
  try { await updateGoalSnapshots(supabase, userId); } catch (e) { goalWarning = e instanceof Error ? e.message : 'Goal snapshot refresh failed'; }
  return NextResponse.json({ deleted: true, goalWarning }, { headers: { 'Cache-Control': 'no-store' } });
}
