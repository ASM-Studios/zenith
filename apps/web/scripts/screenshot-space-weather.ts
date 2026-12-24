import { noaa, sampleTime } from './screenshot-aurora.ts';

const sampleData: Record<string, unknown> = {
  '/api/space-weather/kp': {
    current: { time: sampleTime, kp: 4.33 },
    forecast: [
      { time: '2026-01-16T00:00:00.000Z', kp: 5, status: 'estimated' },
      { time: '2026-01-16T03:00:00.000Z', kp: 3.67, status: 'predicted' },
    ],
  },
  '/api/space-weather/solar-wind': {
    time: sampleTime,
    speedKmPerSecond: 520,
    densityPerCubicCentimeter: 6.4,
    bzNanotesla: -7.5,
  },
  '/api/space-weather/flares': [
    {
      beginTime: '2026-01-14T18:02:00.000Z',
      peakTime: '2026-01-14T18:14:00.000Z',
      endTime: '2026-01-14T18:25:00.000Z',
      classification: 'M1.4',
    },
  ],
  '/api/space-weather/hemispheric-power': {
    observationTime: sampleTime,
    forecastTime: '2026-01-15T21:40:00.000Z',
    northGigawatts: 42,
    southGigawatts: 38,
  },
};

export function spaceWeatherReading(pathname: string): unknown {
  const data = sampleData[pathname];
  if (data === undefined) {
    return undefined;
  }
  return { data, provider: noaa, updatedAt: sampleTime, status: 'fresh' };
}
