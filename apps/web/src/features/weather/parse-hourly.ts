import { type HourlyForecast, HourlyForecastSchema } from '@zenith/core';
import { z } from 'zod';

const hourlySchema = z.array(HourlyForecastSchema);

export function parseHourly(data: unknown): HourlyForecast[] {
  return hourlySchema.parse(data);
}
