import type { SolarFlare, SpaceWeatherQuery } from '@zenith/core';
import { fetchJson } from '@zenith/weather';
import { SWPC_BASE_URL, SWPC_ID } from './identity.ts';
import { mapFlares } from './flares.map.ts';
import { FlaresProductSchema } from './flares.schema.ts';

const FLARES_URL = new URL('json/goes/primary/xray-flares-7-day.json', SWPC_BASE_URL);

export async function fetchFlares({ signal }: SpaceWeatherQuery): Promise<SolarFlare[]> {
  const rows = await fetchJson({ providerId: SWPC_ID, url: FLARES_URL, schema: FlaresProductSchema, signal });
  return mapFlares(rows);
}
