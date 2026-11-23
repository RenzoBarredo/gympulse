import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTraining, manilaToday } from '../src/features/analytics/metrics.ts';

const makeWorkout = (id, date, options={}) => ({
  id, workout_date: date, notes: 'Workout', status: options.status || 'completed',
  workout_exercises: [{ id: `${id}-exercise`, position: 0, exercise_id: 1,
    exercises: { name: 'Bench Press' },
    workout_sets: [
      { id: `${id}-set1`, set_number: 1, reps: 10, weight_kg: 40, is_completed: true },
      { id: `${id}-set2`, set_number: 2, reps: 10, weight_kg: options.weight2 ?? null, is_completed: true },
    ] }],
});

test('eight-week trend contains real session counts and weighted volume', () => {
  // 2026-11-21 is Saturday; the current ISO week starts Monday 2026-11-16.
  const result = analyzeTraining([
    makeWorkout('a', '2026-11-21'),
    makeWorkout('b', '2026-11-16', { weight2: 20 }),
    makeWorkout('c', '2026-11-07'),
  ], '2026-11-21');
  assert.equal(result.weeks.length, 8);
  assert.equal(result.weeks.at(-1).start, '2026-11-16');
  assert.equal(result.weeks.at(-1).workouts, 2);
  assert.equal(result.weeks.at(-1).volume, 1000); // 400 + 600
  assert.equal(result.workouts8Weeks, 3);
  assert.equal(result.totalVolume8Weeks, 1400);
  assert.equal(result.trainingDays30, 3);
  assert.equal(result.exerciseHighlights[0].topWeight, 40);
});

test('out-of-window, future, and incomplete workouts never enter analytics', () => {
  const result = analyzeTraining([
    makeWorkout('old', '2026-08-01'),
    makeWorkout('future', '2026-12-01'),
    makeWorkout('draft', '2026-11-18', {status:'draft'}),
  ], '2026-11-21');
  assert.equal(result.workouts8Weeks, 0);
  assert.equal(result.totalVolume8Weeks, 0);
  assert.equal(result.activeWeeks4, 0);
  assert.equal(result.exerciseHighlights.length, 0);
});

test('date formatting uses Philippines date regardless of UTC calendar day', () => {
  assert.equal(manilaToday(new Date('2026-11-20T17:00:00.000Z')), '2026-11-21');
});
