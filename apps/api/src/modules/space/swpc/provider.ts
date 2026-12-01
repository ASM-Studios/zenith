import type { SpaceWeatherProvider } from '@zenith/core';
import { SWPC_ATTRIBUTION, SWPC_ID } from './identity.ts';
import { fetchKp } from './kp.ts';

export function createSwpcProvider({ now = () => new Date() }: { now?: () => Date } = {}): SpaceWeatherProvider {
  return {
    id: SWPC_ID,
    attribution: SWPC_ATTRIBUTION,
    capabilities: { dataTypes: ['kp'] },
    getKp: (query) => fetchKp(query, now()),
  };
}
