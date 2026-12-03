import type { HemisphericPower } from '@zenith/core';
import { HemisphericPowerSchema, ProviderInvalidResponseError } from '@zenith/core';
import { SWPC_ID } from './identity.ts';

const FIELD_COUNT = 4;
const TIME_PATTERN = /^\d{4}-\d{2}-\d{2}_\d{2}:\d{2}$/;

export function parseLatestHemisphericPower(text: string): HemisphericPower {
  const readings = text.split('\n').flatMap((line) => parseRow(line.trim()));
  const latest = readings.reduce<HemisphericPower | undefined>(
    (best, reading) =>
      best && Date.parse(best.observationTime) >= Date.parse(reading.observationTime) ? best : reading,
    undefined,
  );
  if (!latest) {
    throw new ProviderInvalidResponseError(SWPC_ID, 'no readable hemispheric power row');
  }
  return latest;
}

function parseRow(line: string): HemisphericPower[] {
  if (line === '' || line.startsWith('#')) {
    return [];
  }
  const fields = line.split(/\s+/);
  if (fields.length !== FIELD_COUNT) {
    return [];
  }
  const [observation = '', forecast = '', north = '', south = ''] = fields;
  const parsed = HemisphericPowerSchema.safeParse({
    observationTime: toInstant(observation),
    forecastTime: toInstant(forecast),
    northGigawatts: Number(north),
    southGigawatts: Number(south),
  });
  return parsed.success ? [parsed.data] : [];
}

function toInstant(time: string): string {
  return TIME_PATTERN.test(time) ? `${time.replace('_', 'T')}:00Z` : time;
}
