import { z } from 'zod';

const setSchema = z.object({
  reps: z.number().int().min(1).max(1000),
  weight_kg: z.number().min(0).max(3000).nullable(),
});
export const workoutSchema = z.object({
  workout_date: z.iso.date(),
  notes: z.string().max(1000),
  entries: z.array(z.object({
    exercise_id: z.number().int().positive(),
    sets: z.array(setSchema).min(1).max(20),
  })).min(1).max(20),
});
