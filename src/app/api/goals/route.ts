import { NextResponse } from 'next/server';
import { authenticatedRequest, getJson } from '@/features/goals/api-utils';
import { goalSchema } from '@/features/goals/validation';
import { updateGoalSnapshots } from '@/features/goals/snapshots';

export async function POST(request: Request) {
  const auth = await authenticatedRequest(request);
  if (!auth.ok) return auth.response;
  const parsed = goalSchema.safeParse(await getJson(request));
  if (!parsed.success) return NextResponse.json({ error: 'Check the title, dates, exercise and target.', details: parsed.error.issues }, { status: 400 });
  const { supabase, userId } = auth;
  const { data, error } = await supabase.from('fitness_goals').insert({
    ...parsed.data, user_id: userId, status: 'active',
  }).select('id').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  let warning: string | undefined;
  try { await updateGoalSnapshots(supabase, userId); }
  catch (err) { warning = err instanceof Error ? err.message : 'Progress history could not be refreshed'; }
  return NextResponse.json({ id: data.id, warning }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}
