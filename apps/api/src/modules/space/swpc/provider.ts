import type { SpaceWeatherProvider } from '@zenith/core';
import { fetchFlares } from './flares.ts';
import { SWPC_ATTRIBUTION, SWPC_ID } from './identity.ts';
import { fetchKp } from './kp.ts';
import { fetchSolarWind } from './solar-wind.ts';

export function createSwpcProvider({ now = () => new Date() }: { now?: () => Date } = {}): SpaceWeatherProvider {
  return {
    id: SWPC_ID,
    attribution: SWPC_ATTRIBUTION,
    capabilities: { dataTypes: ['kp', 'solarWind', 'flares'] },
    getKp: (query) => fetchKp(query, now()),
    getSolarWind: fetchSolarWind,
    getFlares: fetchFlares,
  };
}
