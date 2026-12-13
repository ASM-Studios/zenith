import { InstantSchema, ProviderAttributionSchema } from '@zenith/core';
import type { WeatherReading } from '@zenith/weather';
import { z } from 'zod';
import { api } from '../../api/api.ts';

export const InstantDateSchema = InstantSchema.transform((instant) => new Date(instant));

const SpaceReadingSchema = z.object({
  data: z.unknown(),
  provider: z.object({ id: z.string().min(1), attribution: ProviderAttributionSchema }),
  updatedAt: InstantDateSchema,
  status: z.enum(['fresh', 'stale']),
});

export interface ParsedReading<T> {
  reading: WeatherReading;
  data: T;
}

export function parseSpaceReading<T>(body: unknown, schema: z.ZodType<T>): ParsedReading<T> {
  const reading = SpaceReadingSchema.parse(body);
  const data = schema.parse(reading.data);
  return { reading: { ...reading, data }, data };
}

export function fetchSpaceReading<T>(path: string, schema: z.ZodType<T>): Promise<ParsedReading<T>> {
  return api.get(path, (body) => parseSpaceReading(body, schema));
}
