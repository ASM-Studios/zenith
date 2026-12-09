import type { AuroraGridPoint } from '@zenith/core';

export const auroraForecastTime = new Date('2026-12-08T10:45:00.000Z');
export const auroraUpdatedAt = new Date('2026-12-08T10:05:00.000Z');

export const auroraAttribution = {
  name: 'NOAA SWPC',
  url: 'https://www.swpc.noaa.gov',
  licence: 'Public domain',
  licenceUrl: 'https://www.weather.gov/disclaimer',
};

export const auroraSamplePoints: AuroraGridPoint[] = [
  { latitude: 65, longitude: -20, probabilityPercent: 42 },
  { latitude: 70, longitude: 10, probabilityPercent: 12 },
  { latitude: -68, longitude: 140, probabilityPercent: 30 },
];

export const northPeakLine = 'Northern hemisphere: up to 42 % near latitude 65°, longitude -20°.';
export const southPeakLine = 'Southern hemisphere: up to 30 % near latitude -68°, longitude 140°.';

export function auroraReadingBody(points: AuroraGridPoint[] = auroraSamplePoints) {
  return {
    data: { forecastTime: auroraForecastTime.toISOString(), points },
    provider: { id: 'noaa-swpc', attribution: auroraAttribution },
    updatedAt: auroraUpdatedAt.toISOString(),
    status: 'fresh',
  };
}
