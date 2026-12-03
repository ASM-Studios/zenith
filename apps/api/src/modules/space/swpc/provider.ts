import type { SpaceWeatherProvider } from '@zenith/core';
import { fetchAuroraGrid } from './aurora-grid.ts';
import { fetchFlares } from './flares.ts';
import { SWPC_ATTRIBUTION, SWPC_ID } from './identity.ts';
import { fetchHemisphericPower } from './hemispheric-power.ts';
import { fetchKp } from './kp.ts';
import { fetchSolarWind } from './solar-wind.ts';

export function createSwpcProvider({ now = () => new Date() }: { now?: () => Date } = {}): SpaceWeatherProvider {
  return {
    id: SWPC_ID,
    attribution: SWPC_ATTRIBUTION,
    capabilities: { dataTypes: ['kp', 'solarWind', 'flares', 'auroraGrid', 'hemisphericPower'] },
    getKp: (query) => fetchKp(query, now()),
    getSolarWind: fetchSolarWind,
    getFlares: fetchFlares,
    getAuroraGrid: fetchAuroraGrid,
    getHemisphericPower: fetchHemisphericPower,
  };
}
