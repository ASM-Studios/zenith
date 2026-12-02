import type { HemisphericPower, SpaceWeatherQuery } from '@zenith/core';
import { fetchText } from '@zenith/weather';
import { SWPC_BASE_URL, SWPC_ID } from './identity.ts';
import { parseLatestHemisphericPower } from './hemispheric-power.parse.ts';

const HEMISPHERIC_POWER_URL = new URL('text/aurora-nowcast-hemi-power.txt', SWPC_BASE_URL);

export async function fetchHemisphericPower({ signal }: SpaceWeatherQuery): Promise<HemisphericPower> {
  const text = await fetchText({ providerId: SWPC_ID, url: HEMISPHERIC_POWER_URL, signal });
  return parseLatestHemisphericPower(text);
}
