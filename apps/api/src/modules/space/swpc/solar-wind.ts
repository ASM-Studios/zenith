import type { SolarWind, SpaceWeatherQuery } from '@zenith/core';
import { fetchJson } from '@zenith/weather';
import { SWPC_BASE_URL, SWPC_ID } from './identity.ts';
import { mapSolarWind } from './solar-wind.map.ts';
import { MagRowsSchema, WindRowsSchema } from './solar-wind.schema.ts';

const WIND_URL = new URL('json/rtsw/rtsw_wind_1m.json', SWPC_BASE_URL);
const MAG_URL = new URL('json/rtsw/rtsw_mag_1m.json', SWPC_BASE_URL);

export async function fetchSolarWind({ signal }: SpaceWeatherQuery): Promise<SolarWind> {
  const [wind, mag] = await Promise.all([
    fetchJson({ providerId: SWPC_ID, url: WIND_URL, schema: WindRowsSchema, signal }),
    fetchJson({ providerId: SWPC_ID, url: MAG_URL, schema: MagRowsSchema, signal }),
  ]);
  return mapSolarWind(wind, mag);
}
