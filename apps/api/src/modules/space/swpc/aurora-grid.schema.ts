import { LatitudeSchema, PercentSchema } from '@zenith/core';
import { z } from 'zod';
import { SwpcTimeSchema } from './time.ts';

const OVATION_DATA_FORMAT = '[Longitude, Latitude, Aurora]';

const OvationTripleSchema = z.tuple([z.number().min(0).max(359), LatitudeSchema, PercentSchema]);

export const AuroraGridRawSchema = z.object({
  'Observation Time': SwpcTimeSchema,
  'Forecast Time': SwpcTimeSchema,
  'Data Format': z.literal(OVATION_DATA_FORMAT),
  coordinates: z.array(OvationTripleSchema).min(1),
});

export type AuroraGridRaw = z.infer<typeof AuroraGridRawSchema>;
