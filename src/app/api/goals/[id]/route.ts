import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticatedRequest, getJson } from '@/features/goals/api-utils';
import { goalSchema } from '@/features/goals/validation';
import { updateGoalSnapshots } from '@/features/goals/snapshots';

const uuid = z.uuid();
const actionSchema = z.object({ action: z.enum(['cancel', 'reopen']) });

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Context) {
  const auth = await authenticatedRequest(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuid.safeParse(id).success) return NextResponse.json({ error: 'Invalid goal ID' }, { status: 400 });
  const payload = await getJson(request);
  const action = actionSchema.safeParse(payload);
  const { supabase, userId } = auth;
  const parsed = action.success ? null : goalSchema.safeParse(payload);
  if (parsed && !parsed.success) return NextResponse.json({ error: 'Check the goal fields.', details: parsed.error.issues }, { status: 400 });
  const updates = action.success ? { status: action.data.action === 'cancel' ? 'cancelled' : 'active' } : parsed!.data;
  const { data, error } = await supabase.from('fitness_goals').update(updates).eq('id', id)
    .eq('user_id', userId).select('id').maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
  let warning: string | undefined;
  try { await updateGoalSnapshots(supabase, userId); }
  catch (err) { warning = err instanceof Error ? err.message : 'Progress history could not be refreshed'; }
  return NextResponse.json({ id: data.id, warning }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(request: Request, { params }: Context) {
  const auth = await authenticatedRequest(request);
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuid.safeParse(id).success) return NextResponse.json({ error: 'Invalid goal ID' }, { status: 400 });
  const { supabase, userId } = auth;
  const { data, error } = await supabase.from('fitness_goals').delete().eq('id', id).eq('user_id', userId).select('id').maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: 'Goal not found' }, { status: 404 });
  return NextResponse.json({ deleted: true }, { headers: { 'Cache-Control': 'no-store' } });
}
