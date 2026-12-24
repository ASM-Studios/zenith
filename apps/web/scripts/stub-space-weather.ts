import { noaa } from './screenshot-aurora.ts';

const indicatorPath = '/api/indicator';
const HOUR_MS = 3_600_000;
const startMs = Date.UTC(2026, 0, 15, 21, 0, 0);
const sampleTime = new Date(startMs).toISOString();

function hourAfter(index: number): string {
  return new Date(startMs + index * HOUR_MS).toISOString();
}

const sampleData: Record<string, () => unknown> = {
  '/api/space-weather/kp': () => ({
    current: { time: sampleTime, kp: 4.33 },
    forecast: Array.from({ length: 8 }, (_, index) => ({
      time: hourAfter(3 * (index + 1)),
      kp: 3 + (index % 3),
      status: index === 0 ? 'estimated' : 'predicted',
    })),
  }),
  '/api/space-weather/solar-wind': () => ({
    time: sampleTime,
    speedKmPerSecond: 432,
    densityPerCubicCentimeter: 5.2,
    bzNanotesla: -3.4,
  }),
  '/api/space-weather/flares': () => [
    { beginTime: hourAfter(-6), peakTime: hourAfter(-5), endTime: hourAfter(-4), classification: 'M1.4' },
  ],
  '/api/space-weather/hemispheric-power': () => ({
    observationTime: sampleTime,
    forecastTime: hourAfter(1),
    northGigawatts: 34,
    southGigawatts: 31,
  }),
  [indicatorPath]: () =>
    Array.from({ length: 24 }, (_, index) => ({
      time: hourAfter(index),
      visibilityPercent: (index * 7) % 100,
      auroraScore: (index * 3) % 60,
    })),
};

export function spaceWeatherReading(pathname: string): unknown {
  const data = sampleData[pathname]?.();
  if (data === undefined) {
    return undefined;
  }
  const reading = { data, provider: noaa, updatedAt: sampleTime, status: 'fresh' };
  return pathname === indicatorPath ? { ...reading, spaceProvider: noaa } : reading;
}
