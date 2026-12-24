import {
  stubHemisphericPower,
  stubKp,
  stubSolarFlares,
  stubSolarWind,
  stubSpaceWeatherAttribution,
} from '@zenith/core/testing';

const indicatorPath = '/api/indicator';
const provider = { id: 'sample', attribution: stubSpaceWeatherAttribution };
const hourMs = 3_600_000;
const firstHour = Date.UTC(2026, 0, 15, 12);
const updatedAt = '2026-01-15T00:00:00.000Z';

function sampleIndicatorHour(_: unknown, index: number) {
  const darkness = Math.max(0, Math.sin(((index - 6) * Math.PI) / 12));
  return {
    time: new Date(firstHour + index * hourMs).toISOString(),
    visibilityPercent: Math.round(90 * darkness),
    auroraScore: index < 12 ? Math.round(40 * darkness) : null,
  };
}

const samples: Record<string, unknown> = {
  '/api/space-weather/kp': stubKp,
  '/api/space-weather/solar-wind': stubSolarWind,
  '/api/space-weather/flares': stubSolarFlares,
  '/api/space-weather/hemispheric-power': stubHemisphericPower,
  [indicatorPath]: Array.from({ length: 48 }, sampleIndicatorHour),
};

export function sampleReading(pathname: string): unknown {
  const data = samples[pathname];
  if (data === undefined) {
    return undefined;
  }
  const reading = { data, provider, updatedAt, status: 'fresh' };
  return pathname === indicatorPath ? { ...reading, spaceProvider: provider } : reading;
}
