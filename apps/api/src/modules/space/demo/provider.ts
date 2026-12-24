import { SPACE_WEATHER_DATA_TYPES, type SpaceWeatherProvider } from '@zenith/core';
import { DEMO_ATTRIBUTION, DEMO_ID } from '@zenith/weather/demo';
import { demoAuroraGrid, demoHemisphericPower } from './aurora.ts';
import { demoKp } from './kp.ts';
import { demoFlares, demoSolarWind } from './sun.ts';

export function createDemoSpaceWeatherProvider({
  now = () => new Date(),
}: { now?: () => Date } = {}): SpaceWeatherProvider {
  return {
    id: DEMO_ID,
    attribution: DEMO_ATTRIBUTION,
    capabilities: { dataTypes: [...SPACE_WEATHER_DATA_TYPES] },
    getKp: async () => demoKp(now()),
    getSolarWind: async () => demoSolarWind(now()),
    getFlares: async () => demoFlares(now()),
    getAuroraGrid: async () => demoAuroraGrid(now()),
    getHemisphericPower: async () => demoHemisphericPower(now()),
  };
}
