import { WeatherDataTypeSchema } from '@zenith/core';
import { z } from 'zod';

function coordinate(min: number, max: number) {
  return z.string().trim().min(1).transform(Number).pipe(z.number().min(min).max(max));
}

export const pointQuery = z.object({
  latitude: coordinate(-90, 90),
  longitude: coordinate(-180, 180),
});

export const weatherQuery = pointQuery.extend({
  provider: z.string().min(1).max(64).optional(),
});

export const sourcesQuery = pointQuery.extend({
  dataType: WeatherDataTypeSchema,
});
