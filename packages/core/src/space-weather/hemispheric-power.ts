import { z } from 'zod';
import { InstantSchema, NonNegativeSchema } from '../weather/scalars.ts';

export const HemisphericPowerSchema = z.object({
  observationTime: InstantSchema,
  forecastTime: InstantSchema,
  northGigawatts: NonNegativeSchema,
  southGigawatts: NonNegativeSchema,
});

export type HemisphericPower = z.infer<typeof HemisphericPowerSchema>;
