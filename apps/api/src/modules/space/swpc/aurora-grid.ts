import type { AuroraGrid, SpaceWeatherQuery } from '@zenith/core';
import { fetchJson } from '@zenith/weather';
import { SWPC_BASE_URL, SWPC_ID } from './identity.ts';
import { mapAuroraGrid } from './aurora-grid.map.ts';
import { AuroraGridRawSchema } from './aurora-grid.schema.ts';

const AURORA_GRID_URL = new URL('json/ovation_aurora_latest.json', SWPC_BASE_URL);

export async function fetchAuroraGrid({ signal }: SpaceWeatherQuery): Promise<AuroraGrid> {
  const raw = await fetchJson({ providerId: SWPC_ID, url: AURORA_GRID_URL, schema: AuroraGridRawSchema, signal });
  return mapAuroraGrid(raw);
}
