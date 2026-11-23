import type { WorkoutRow } from '../workouts/types';

export type WeekPoint = { week: string; start: string; workouts: number; volume: number };
export type DayPoint = { date: string; label: string; workouts: number; volume: number };
export type ExerciseHighlight = { id: number; name: string; sessions: number; sets: number; topWeight: number; totalVolume: number };
export type TrainingAnalytics = {
  weeks: WeekPoint[];
  days: DayPoint[];
  trainingDays30: number;
  activeWeeks4: number;
  totalVolume8Weeks: number;
  workouts8Weeks: number;
  exerciseHighlights: ExerciseHighlight[];
};

const DAY_MS = 86400000;

/** Returns a date-only ISO string in Asia/Manila, regardless of server timezone. */
export function manilaToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const read = (type: string) => parts.find(part => part.type === type)?.value ?? '';
  return `${read('year')}-${read('month')}-${read('day')}`;
}

export function dateOrdinal(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
}
export function ordinalDate(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}
function isoWeekStart(day: number): number {
  // Monday is the start of every reporting week.
  return day - (new Date(day * DAY_MS).getUTCDay() + 6) % 7;
}
function shortDate(iso: string) {
  const [y,m,d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d)));
}
export function volumeOf(workout: WorkoutRow): number {
  return workout.workout_exercises.reduce((total, entry) => total +
    entry.workout_sets.reduce((sum, set) => sum + (set.is_completed ? Number(set.weight_kg ?? 0) * set.reps : 0), 0), 0);
}

/** All inputs are authenticated users' real database records, not example/chart data. */
export function analyzeTraining(workouts: WorkoutRow[], today: string): TrainingAnalytics {
  const todayDay = dateOrdinal(today);
  const thisMonday = isoWeekStart(todayDay);
  const firstWeek = thisMonday - 7 * 7;
  const weeks: WeekPoint[] = Array.from({ length: 8 }, (_, i) => {
    const start = ordinalDate(firstWeek + i * 7);
    return { week: shortDate(start), start, workouts: 0, volume: 0 };
  });
  const days: DayPoint[] = Array.from({ length: 14 }, (_, i) => {
    const date = ordinalDate(todayDay - 13 + i);
    return { date, label: shortDate(date), workouts: 0, volume: 0 };
  });
  const active30 = new Set<string>();
  const exercises = new Map<number, ExerciseHighlight>();
  let workouts8Weeks = 0;
  let totalVolume8Weeks = 0;
  for (const workout of workouts) {
    if (workout.status !== 'completed') continue;
    const day = dateOrdinal(workout.workout_date);
    if (day > todayDay || day < firstWeek) continue;
    const total = volumeOf(workout);
    const weekIndex = Math.floor((isoWeekStart(day) - firstWeek) / 7);
    if (weekIndex < 0 || weekIndex >= weeks.length) continue;
    weeks[weekIndex].workouts += 1;
    weeks[weekIndex].volume += total;
    workouts8Weeks++;
    totalVolume8Weeks += total;
    if (day >= todayDay - 29) active30.add(workout.workout_date);
    if (day >= todayDay - 13) {
      const point = days[day - (todayDay - 13)];
      point.workouts += 1;
      point.volume += total;
    }
    for (const entry of workout.workout_exercises) {
      const prev = exercises.get(entry.exercise_id) ?? {
        id: entry.exercise_id, name: entry.exercises?.name || 'Exercise', sessions: 0,
        sets: 0, topWeight: 0, totalVolume: 0,
      };
      prev.sessions++;
      for (const set of entry.workout_sets) {
        if (!set.is_completed) continue;
        prev.sets++;
        const weight = Number(set.weight_kg ?? 0);
        prev.topWeight = Math.max(prev.topWeight, weight);
        prev.totalVolume += weight * set.reps;
      }
      exercises.set(entry.exercise_id, prev);
    }
  }
  return {
    weeks, days, trainingDays30: active30.size,
    activeWeeks4: weeks.slice(-4).filter(w => w.workouts > 0).length,
    workouts8Weeks, totalVolume8Weeks,
    exerciseHighlights: [...exercises.values()].sort((a,b) => b.sessions - a.sessions || b.totalVolume - a.totalVolume).slice(0, 6),
  };
}
