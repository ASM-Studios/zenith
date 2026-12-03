import type { Kp, SpaceWeatherQuery } from '@zenith/core';
import { fetchJson } from '@zenith/weather';
import { SWPC_BASE_URL, SWPC_ID } from './identity.ts';
import { mapKp } from './kp.map.ts';
import { KpRowsSchema } from './kp.schema.ts';

const KP_URL = new URL('products/noaa-planetary-k-index-forecast.json', SWPC_BASE_URL);

export async function fetchKp({ signal }: SpaceWeatherQuery, now: Date): Promise<Kp> {
  const rows = await fetchJson({ providerId: SWPC_ID, url: KP_URL, schema: KpRowsSchema, signal });
  return mapKp(rows, now);
}
