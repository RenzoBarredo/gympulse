import { z } from 'zod';

const date = z.iso.date();
export const goalSchema = z.object({
  title: z.string().trim().min(3).max(120),
  metric: z.enum(['workout_count', 'weekly_workouts', 'max_weight', 'training_volume']),
  exercise_id: z.number().int().positive().nullable(),
  baseline_value: z.number().finite().min(0).max(1_000_000_000),
  target_value: z.number().finite().positive().max(1_000_000_000),
  start_date: date,
  target_date: date.nullable(),
}).superRefine((value, context) => {
  if (value.target_value <= value.baseline_value) context.addIssue({ code: 'custom', path: ['target_value'], message: 'Target must be higher than starting value.' });
  if (value.target_date && value.target_date < value.start_date) context.addIssue({ code: 'custom', path: ['target_date'], message: 'Deadline cannot precede the start date.' });
  if (value.metric === 'max_weight' && !value.exercise_id) context.addIssue({ code: 'custom', path: ['exercise_id'], message: 'Select an exercise for a strength goal.' });
  if ((value.metric === 'workout_count' || value.metric === 'weekly_workouts') && value.exercise_id) context.addIssue({ code: 'custom', path: ['exercise_id'], message: 'Session goals include all exercises.' });
  if ((value.metric === 'workout_count' || value.metric === 'weekly_workouts') && (!Number.isInteger(value.target_value) || !Number.isInteger(value.baseline_value))) context.addIssue({ code: 'custom', path: ['target_value'], message: 'Workout counts must be whole numbers.' });
});
