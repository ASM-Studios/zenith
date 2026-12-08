import { type AuroraGridPoint, AuroraGridPointSchema, InstantSchema, ProviderAttributionSchema } from '@zenith/core';
import type { WeatherReading } from '@zenith/weather';
import { z } from 'zod';
import { api } from '../../api/api.ts';

export const auroraOvalPath = '/api/space-weather/aurora/oval';

export interface AuroraOval {
  forecastTime: Date;
  points: AuroraGridPoint[];
}

const InstantDateSchema = InstantSchema.transform((instant) => new Date(instant));

const AuroraOvalSchema = z.object({
  forecastTime: InstantDateSchema,
  points: z.array(AuroraGridPointSchema),
});

const AuroraOvalReadingSchema = z.object({
  data: z.unknown(),
  provider: z.object({ id: z.string().min(1), attribution: ProviderAttributionSchema }),
  updatedAt: InstantDateSchema,
  status: z.enum(['fresh', 'stale']),
});

export function parseAuroraOvalReading(body: unknown): { reading: WeatherReading; oval: AuroraOval } {
  const reading = AuroraOvalReadingSchema.parse(body);
  const oval = AuroraOvalSchema.parse(reading.data);
  return { reading: { ...reading, data: oval }, oval };
}

export function fetchAuroraOval(): Promise<{ reading: WeatherReading; oval: AuroraOval }> {
  return api.get(auroraOvalPath, parseAuroraOvalReading);
}
