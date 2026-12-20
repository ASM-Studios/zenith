import { z } from 'zod';
import { InstantSchema, PercentSchema } from '../weather/scalars.ts';

export const IndicatorHourSchema = z.object({
  time: InstantSchema,
  visibilityPercent: PercentSchema.nullable(),
  auroraScore: PercentSchema.nullable(),
});

export const IndicatorSchema = z.array(IndicatorHourSchema);

export type IndicatorHour = z.infer<typeof IndicatorHourSchema>;
