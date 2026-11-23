import { requireUser } from '@/lib/supabase/auth';
import { workoutSelect, type WorkoutRow } from '@/features/workouts/types';
import { dateOrdinal, ordinalDate, manilaToday } from './metrics';

export async function loadTrainingWindow() {
  const { supabase, userId } = await requireUser();
  const today = manilaToday();
  // Start of the oldest of eight complete/current ISO calendar weeks.
  const day = dateOrdinal(today);
  const monday = day - (new Date(day * 86400000).getUTCDay() + 6) % 7;
  const since = ordinalDate(monday - 7 * 7);
  const rows: WorkoutRow[] = [];
  let errorMessage = '';
  // Supabase REST limits individual responses; fetch each page until no more records remain.
  for (let offset = 0; offset < 20000; offset += 100) {
    const { data, error } = await supabase.from('workouts').select(workoutSelect)
      .eq('user_id', userId).eq('status','completed').gte('workout_date', since)
      .lte('workout_date', today).order('workout_date', { ascending: false })
      .range(offset, offset + 99);
    if (error) { errorMessage = error.message; rows.length = 0; break; }
    const page = (data ?? []) as unknown as WorkoutRow[];
    rows.push(...page);
    if (page.length < 100) break;
    if (offset === 19900) { errorMessage = 'Too many recent workouts to display at once.'; rows.length = 0; }
  }
  return { rows, today, errorMessage, supabase, userId };
}
