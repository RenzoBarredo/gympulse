import test from 'node:test';
import assert from 'node:assert/strict';
import { workload, displayDate } from '../src/features/workouts/types.ts';

test('three sets of 40kg x 10 reps produce 1200kg training volume', () => {
  const workout = { workout_exercises: [{ workout_sets: [
    { reps:10, weight_kg:40, is_completed:true },
    { reps:10, weight_kg:40, is_completed:true },
    { reps:10, weight_kg:40, is_completed:true },
  ] }] };
  assert.equal(workload(workout), 1200);
});
test('bodyweight and incomplete sets do not contribute weighted volume', () => {
  const workout = { workout_exercises: [{ workout_sets: [
    { reps:15, weight_kg:null, is_completed:true },
    { reps:10, weight_kg:80, is_completed:false },
    { reps:8, weight_kg:50, is_completed:true },
  ] }] };
  assert.equal(workload(workout), 400);
});
test('date-only strings preserve the recorded calendar date', () => {
  assert.equal(displayDate('2026-11-21'), 'Nov 21, 2026');
});
