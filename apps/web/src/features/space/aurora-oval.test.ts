import { afterEach, describe, expect, test, vi } from 'vitest';
import { json, stubApi } from '../../test/stub-api.ts';
import { auroraOvalPath, fetchAuroraOval, parseAuroraOvalReading } from './aurora-oval.ts';
import {
  auroraAttribution,
  auroraForecastTime,
  auroraReadingBody,
  auroraSamplePoints,
  auroraUpdatedAt,
} from './aurora-test-readings.ts';

describe('aurora oval', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('reads the forecast time, the points and the NOAA attribution', () => {
    const { reading, oval } = parseAuroraOvalReading(auroraReadingBody());

    expect(oval).toEqual({ forecastTime: auroraForecastTime, points: auroraSamplePoints });
    expect(reading).toEqual({
      data: oval,
      provider: { id: 'noaa-swpc', attribution: auroraAttribution },
      updatedAt: auroraUpdatedAt,
      status: 'fresh',
    });
  });

  test('accepts an empty grid', () => {
    expect(parseAuroraOvalReading(auroraReadingBody([])).oval.points).toEqual([]);
  });

  test('rejects a point outside the globe', () => {
    const outside = { latitude: 91, longitude: -20, probabilityPercent: 42 };
    expect(() => parseAuroraOvalReading(auroraReadingBody([outside]))).toThrow(/latitude/);
  });

  test('fetches the oval from the API path', async () => {
    const fetch = stubApi({ [`GET ${auroraOvalPath}`]: json(200, auroraReadingBody()) });

    const { oval } = await fetchAuroraOval();

    expect(oval.points).toEqual(auroraSamplePoints);
    expect(fetch).toHaveBeenCalledWith(auroraOvalPath, expect.objectContaining({ method: 'GET' }));
  });
});
