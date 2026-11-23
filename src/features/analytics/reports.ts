import { dateOrdinal, ordinalDate } from './metrics.ts';
import type { WorkoutRow } from '../workouts/types';

export function isDateOnly(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return ordinalDate(dateOrdinal(value)) === value;
}
export type DateRange = { from: string; to: string };
export function parseReportRange(from: unknown, to: unknown, today: string): { range?: DateRange; error?: string } {
  if (!isDateOnly(from) || !isDateOnly(to)) return { error: 'Enter valid start and end dates.' };
  const days = dateOrdinal(to) - dateOrdinal(from);
  if (days < 0) return { error: 'End date must be on or after start date.' };
  if (to > today) return { error: 'The end date cannot be in the future.' };
  if (days > 365) return { error: 'Choose a date range of at most 366 days.' };
  return { range: { from, to } };
}
export type ReportWeek = { week: string; workouts: number; volume: number };
export type ReportSummary = { sessions: number; volume: number; distinctDays: number; completedSets: number; weeks: ReportWeek[]; workoutConsistency: number };
export function buildReport(rows: WorkoutRow[], range: DateRange): ReportSummary {
  const startDay = dateOrdinal(range.from);
  const endDay = dateOrdinal(range.to);
  const startWeek = startDay - (new Date(startDay*86400000).getUTCDay()+6)%7;
  const lastWeek = endDay - (new Date(endDay*86400000).getUTCDay()+6)%7;
  const weeks: ReportWeek[] = Array.from({ length: 1 + (lastWeek-startWeek)/7 },(_,i)=>({week: ordinalDate(startWeek+i*7),workouts:0,volume:0}));
  const trainingDays = new Set<string>();
  let sessions=0, volume=0, completedSets=0;
  for (const workout of rows) {
    if (workout.status !== 'completed' || workout.workout_date < range.from || workout.workout_date > range.to) continue;
    const day = dateOrdinal(workout.workout_date);
    const monday=day - (new Date(day*86400000).getUTCDay()+6)%7;
    const week = weeks[(monday-startWeek)/7];
    trainingDays.add(workout.workout_date); sessions++; week.workouts++;
    for(const exercise of workout.workout_exercises) for(const set of exercise.workout_sets) {
      if (!set.is_completed) continue;
      completedSets++;
      const weight = Number(set.weight_kg??0)*set.reps;
      volume += weight; week.volume += weight;
    }
  }
  return { sessions, volume: Math.round(volume*100)/100, completedSets,
    distinctDays: trainingDays.size, weeks,
    workoutConsistency: Math.round((trainingDays.size / (endDay-startDay+1)) * 100) };
}
/** Prevent spreadsheet formulas from executing when a user opens downloaded CSV. */
export function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[\s\uFEFF]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"','""')}"`;
}
export function createWorkoutCsv(rows: WorkoutRow[], range: DateRange): string {
  const lines = [['Workout date','Workout status','Workout notes','Exercise','Set','Reps','Weight (kg)','Completed','Volume (kg)']];
  for (const workout of rows) {
    if (workout.workout_date < range.from || workout.workout_date > range.to) continue;
    for (const entry of workout.workout_exercises) {
      for (const set of entry.workout_sets) {
        const load = set.weight_kg === null ? '' : Number(set.weight_kg);
        lines.push([workout.workout_date, workout.status, workout.notes, entry.exercises?.name ?? 'Exercise',
          String(set.set_number), String(set.reps), String(load), set.is_completed ? 'Yes' : 'No',
          String(set.is_completed ? Number(set.weight_kg??0)*set.reps : 0)]);
      }
    }
  }
  return '\uFEFF' + lines.map(row=>row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
