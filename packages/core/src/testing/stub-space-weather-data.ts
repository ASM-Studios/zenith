import type { AuroraGrid, HemisphericPower, Kp, SolarFlare, SolarWind } from '../space-weather/index.ts';
import type { ProviderAttribution } from '../weather/index.ts';
import { stubAttribution } from './stub-weather-data.ts';

const STUB_TIME = '2026-01-15T00:00:00.000Z';
const STUB_FORECAST_TIME = '2026-01-15T00:45:00.000Z';

export const stubSpaceWeatherAttribution: ProviderAttribution = {
  ...stubAttribution,
  name: 'Zenith space weather stub',
};

export const stubKp: Kp = {
  current: { time: STUB_TIME, kp: 4.33 },
  forecast: [
    { time: '2026-01-15T03:00:00.000Z', kp: 5, status: 'estimated' },
    { time: '2026-01-16T00:00:00.000Z', kp: 3.67, status: 'predicted' },
    { time: '2026-01-17T00:00:00.000Z', kp: 2, status: 'predicted' },
  ],
};

export const stubSolarWind: SolarWind = {
  time: STUB_TIME,
  speedKmPerSecond: 520,
  densityPerCubicCentimeter: 6.4,
  bzNanotesla: -7.5,
};

export const stubSolarFlare: SolarFlare = {
  beginTime: '2026-01-14T18:02:00.000Z',
  peakTime: '2026-01-14T18:14:00.000Z',
  endTime: '2026-01-14T18:25:00.000Z',
  classification: 'M1.4',
};

export const stubSolarFlares: SolarFlare[] = [stubSolarFlare];

export const stubAuroraGrid: AuroraGrid = {
  observationTime: STUB_TIME,
  forecastTime: STUB_FORECAST_TIME,
  points: [-70, 50, 60, 70].flatMap((latitude) =>
    [-120, 0, 20].map((longitude) => ({
      latitude,
      longitude,
      probabilityPercent: Math.abs(latitude) - 45,
    })),
  ),
};

export function fullAuroraGrid(probabilityAt: (latitude: number, longitude: number) => number): AuroraGrid {
  const points = Array.from({ length: 181 * 360 }, (_, index) => {
    const latitude = Math.floor(index / 360) - 90;
    const longitude = (index % 360) - 180;
    return { latitude, longitude, probabilityPercent: probabilityAt(latitude, longitude) };
  });
  return { ...stubAuroraGrid, points };
}

export const stubHemisphericPower: HemisphericPower = {
  observationTime: STUB_TIME,
  forecastTime: STUB_FORECAST_TIME,
  northGigawatts: 42,
  southGigawatts: 38,
};
