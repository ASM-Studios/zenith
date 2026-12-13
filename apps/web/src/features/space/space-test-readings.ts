import { auroraAttribution, auroraUpdatedAt } from './aurora-test-readings.ts';

export function spaceReadingBody(data: unknown, status = 'fresh') {
  return {
    data,
    provider: { id: 'noaa-swpc', attribution: auroraAttribution },
    updatedAt: auroraUpdatedAt.toISOString(),
    status,
  };
}

export const kpSample = {
  current: { time: '2026-12-08T09:00:00.000Z', kp: 5.33 },
  forecast: [
    { time: '2026-12-08T12:00:00.000Z', kp: 4.33, status: 'predicted' },
    { time: '2026-12-08T15:00:00.000Z', kp: 3, status: 'predicted' },
  ],
};

export const solarWindSample = {
  time: '2026-12-08T10:00:00.000Z',
  speedKmPerSecond: 512.4,
  densityPerCubicCentimeter: 6.25,
  bzNanotesla: -7.5,
};

export const flaresSample = [
  { beginTime: '2026-12-07T08:00:00.000Z', peakTime: null, endTime: null, classification: 'C2.1' },
  { beginTime: '2026-12-08T02:00:00.000Z', peakTime: null, endTime: null, classification: 'M1.4' },
];

export const hemisphericPowerSample = {
  observationTime: '2026-12-08T10:00:00.000Z',
  forecastTime: '2026-12-08T10:45:00.000Z',
  northGigawatts: 42.5,
  southGigawatts: 38,
};
