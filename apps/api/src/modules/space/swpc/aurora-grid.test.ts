import { AuroraGridSchema, ProviderInvalidResponseError } from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../../../../test/msw-server.js';
import { fetchAuroraGrid } from './aurora-grid.ts';

const AURORA_URL = 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json';

function ovation(coordinates: number[][], dataFormat = '[Longitude, Latitude, Aurora]') {
  return {
    'Observation Time': '2026-12-01T16:07:00Z',
    'Forecast Time': '2026-12-01T17:12:00Z',
    'Data Format': dataFormat,
    coordinates,
    type: 'MultiPoint',
  };
}

function serve(body: unknown) {
  server.use(http.get(AURORA_URL, () => HttpResponse.json(body)));
  return fetchAuroraGrid({});
}

describe('fetchAuroraGrid', () => {
  it('maps each triple to a geographic point with the observation and forecast times', async () => {
    const grid = await serve(
      ovation([
        [0, -90, 0],
        [45, 60, 80],
      ]),
    );

    expect(grid).toEqual({
      observationTime: '2026-12-01T16:07:00Z',
      forecastTime: '2026-12-01T17:12:00Z',
      points: [
        { latitude: -90, longitude: 0, probabilityPercent: 0 },
        { latitude: 60, longitude: 45, probabilityPercent: 80 },
      ],
    });
  });

  it('converts longitudes counted from 0 to 360 into -180 to 180', async () => {
    const grid = await serve(
      ovation([
        [0, 0, 1],
        [180, 0, 1],
        [270, 0, 1],
        [359, 0, 1],
      ]),
    );

    expect(grid.points.map((point) => point.longitude)).toEqual([0, 180, -90, -1]);
  });

  it('zeroes the stray equatorial values NOAA publishes below 30 degrees of latitude', async () => {
    const grid = await serve(
      ovation([
        [10, 0, 4],
        [10, -2, 1],
        [10, 29, 3],
        [10, -30, 7],
        [10, 30, 9],
        [10, 65, 55],
      ]),
    );

    expect(grid.points.map((point) => point.probabilityPercent)).toEqual([0, 0, 0, 7, 9, 55]);
  });

  it('returns a grid that parses with AuroraGridSchema', async () => {
    const grid = await serve(ovation([[10, 20, 30]]));

    expect(AuroraGridSchema.parse(grid)).toEqual(grid);
  });

  it('rejects an aurora value above 100', async () => {
    await expect(serve(ovation([[10, 20, 101]]))).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });

  it('rejects a longitude of 360 or more', async () => {
    await expect(serve(ovation([[360, 20, 10]]))).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });

  it('rejects a changed column order', async () => {
    await expect(serve(ovation([[10, 20, 30]], '[Latitude, Longitude, Aurora]'))).rejects.toBeInstanceOf(
      ProviderInvalidResponseError,
    );
  });

  it('rejects an empty grid', async () => {
    await expect(serve(ovation([]))).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });
});
