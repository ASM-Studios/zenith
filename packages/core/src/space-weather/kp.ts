import { z } from 'zod';
import { InstantSchema } from '../weather/scalars.ts';

export const KpIndexSchema = z.number().min(0).max(9);

export const KpReadingSchema = z.object({
  time: InstantSchema,
  kp: KpIndexSchema,
});

export const KpForecastEntrySchema = KpReadingSchema.extend({
  status: z.enum(['estimated', 'predicted']),
});

export const KpSchema = z.object({
  current: KpReadingSchema,
  forecast: z.array(KpForecastEntrySchema),
});

export type KpReading = z.infer<typeof KpReadingSchema>;
export type KpForecastEntry = z.infer<typeof KpForecastEntrySchema>;
export type Kp = z.infer<typeof KpSchema>;
