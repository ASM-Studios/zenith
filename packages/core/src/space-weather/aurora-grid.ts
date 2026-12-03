import { z } from 'zod';
import { LatitudeSchema, LongitudeSchema } from '../weather/geo-point.ts';
import { InstantSchema, PercentSchema } from '../weather/scalars.ts';

export const AuroraGridPointSchema = z.object({
  latitude: LatitudeSchema,
  longitude: LongitudeSchema,
  probabilityPercent: PercentSchema,
});

export const AuroraGridSchema = z.object({
  observationTime: InstantSchema,
  forecastTime: InstantSchema,
  points: z.array(AuroraGridPointSchema).min(1),
});

export type AuroraGridPoint = z.infer<typeof AuroraGridPointSchema>;
export type AuroraGrid = z.infer<typeof AuroraGridSchema>;
