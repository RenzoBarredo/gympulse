import type { createClient } from '@/lib/supabase/server';
import { workoutSelect, type WorkoutRow } from './types';

type Client = Awaited<ReturnType<typeof createClient>>;

/** Exhaustively retrieve the student's own workouts; never silently truncate exports or PRs. */
export async function listUserWorkouts(
  supabase: Client, userId: string,
  options: { from?: string; to?: string; completed?: boolean } = {},
): Promise<WorkoutRow[]> {
  const rows: WorkoutRow[] = [];
  for (let offset = 0; offset < 20000; offset += 100) {
    let query = supabase.from('workouts').select(workoutSelect).eq('user_id', userId)
      .order('workout_date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + 99);
    if (options.from) query = query.gte('workout_date', options.from);
    if (options.to) query = query.lte('workout_date', options.to);
    if (options.completed) query = query.eq('status', 'completed');
    const { data, error } = await query;
    if (error) throw new Error(`Unable to load workout history: ${error.message}`);
    const page = (data ?? []) as unknown as WorkoutRow[];
    rows.push(...page);
    if (page.length < 100) return rows;
  }
  throw new Error('Too many workout records for this report. Narrow the date range.');
}
