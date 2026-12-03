import { z } from 'zod';
import { InstantSchema, NonNegativeSchema } from '../weather/scalars.ts';

export const SolarWindSchema = z.object({
  time: InstantSchema,
  speedKmPerSecond: NonNegativeSchema.nullable(),
  densityPerCubicCentimeter: NonNegativeSchema.nullable(),
  bzNanotesla: z.number().nullable(),
});

export type SolarWind = z.infer<typeof SolarWindSchema>;
