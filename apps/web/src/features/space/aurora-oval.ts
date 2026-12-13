import { type AuroraGridPoint, AuroraGridPointSchema } from '@zenith/core';
import type { WeatherReading } from '@zenith/weather';
import { z } from 'zod';
import { api } from '../../api/api.ts';
import { InstantDateSchema, parseSpaceReading } from './space-reading.ts';

export const auroraOvalPath = '/api/space-weather/aurora/oval';

export interface AuroraOval {
  forecastTime: Date;
  points: AuroraGridPoint[];
}

const AuroraOvalSchema = z.object({
  forecastTime: InstantDateSchema,
  points: z.array(AuroraGridPointSchema),
});

export function parseAuroraOvalReading(body: unknown): { reading: WeatherReading; oval: AuroraOval } {
  const { reading, data } = parseSpaceReading(body, AuroraOvalSchema);
  return { reading, oval: data };
}

export function fetchAuroraOval(): Promise<{ reading: WeatherReading; oval: AuroraOval }> {
  return api.get(auroraOvalPath, parseAuroraOvalReading);
}
