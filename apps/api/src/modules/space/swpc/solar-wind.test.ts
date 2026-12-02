import { ProviderInvalidResponseError, SolarWindSchema } from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../../../../test/msw-server.js';
import { fetchSolarWind } from './solar-wind.ts';

const WIND_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_wind_1m.json';
const MAG_URL = 'https://services.swpc.noaa.gov/json/rtsw/rtsw_mag_1m.json';

type Rows = Record<string, unknown>[];

function wind(time_tag: string, active: boolean, extra: Record<string, unknown> = {}) {
  return { time_tag, active, source: 'SOLAR1', proton_speed: 412.3, proton_density: 5.1, ...extra };
}

function mag(time_tag: string, active: boolean, bz_gsm: number | null) {
  return { time_tag, active, source: 'SOLAR1', bt: 6.1, bz_gse: -1.2, bz_gsm };
}

function serve({ wind: windRows, mag: magRows }: { wind: Rows; mag: Rows }) {
  server.use(
    http.get(WIND_URL, () => HttpResponse.json(windRows)),
    http.get(MAG_URL, () => HttpResponse.json(magRows)),
  );
}

describe('fetchSolarWind', () => {
  it('takes the newest active reading, ignoring inactive spacecraft', async () => {
    serve({
      wind: [
        wind('2026-12-01T16:45:00', false, { proton_speed: 900 }),
        wind('2026-12-01T16:35:00', true, { proton_speed: 400 }),
        wind('2026-12-01T16:40:00', true),
      ],
      mag: [mag('2026-12-01T16:40:00', true, -2.4)],
    });

    const solarWind = SolarWindSchema.parse(await fetchSolarWind({}));

    expect(solarWind).toEqual({
      time: '2026-12-01T16:40:00Z',
      speedKmPerSecond: 412.3,
      densityPerCubicCentimeter: 5.1,
      bzNanotesla: -2.4,
    });
  });

  it('reads bz_gsm from the nearest active magnetometer row', async () => {
    serve({
      wind: [wind('2026-12-01T16:40:00', true)],
      mag: [
        mag('2026-12-01T16:30:00', true, 3),
        mag('2026-12-01T16:41:00', false, 9),
        mag('2026-12-01T16:39:00', true, -2.4),
        mag('2026-12-01T16:55:00', true, 7),
      ],
    });

    const solarWind = SolarWindSchema.parse(await fetchSolarWind({}));

    expect(solarWind.bzNanotesla).toBe(-2.4);
  });

  it('gives a null Bz when the magnetometer lags more than ten minutes', async () => {
    serve({
      wind: [wind('2026-12-01T16:40:00', true)],
      mag: [mag('2026-12-01T16:29:59', true, -5)],
    });

    const solarWind = SolarWindSchema.parse(await fetchSolarWind({}));

    expect(solarWind.bzNanotesla).toBeNull();
  });

  it.each([
    ['is null', { proton_speed: null }],
    ['is absent', { proton_speed: undefined }],
  ])('keeps a missing speed null when the field %s', async (_case, extra) => {
    serve({
      wind: [wind('2026-12-01T16:40:00', true, extra)],
      mag: [mag('2026-12-01T16:40:00', true, -2.4)],
    });

    const solarWind = SolarWindSchema.parse(await fetchSolarWind({}));

    expect(solarWind.speedKmPerSecond).toBeNull();
  });

  it.each([
    ['has no active row', [mag('2026-12-01T16:40:00', false, -2.4)]],
    ['reports no Bz', [mag('2026-12-01T16:40:00', true, null)]],
  ])('gives a null Bz when the magnetometer %s', async (_case, magRows) => {
    serve({ wind: [wind('2026-12-01T16:40:00', true)], mag: magRows });

    const solarWind = SolarWindSchema.parse(await fetchSolarWind({}));

    expect(solarWind.bzNanotesla).toBeNull();
  });

  it('keeps a missing density null', async () => {
    serve({
      wind: [wind('2026-12-01T16:40:00', true, { proton_density: null })],
      mag: [mag('2026-12-01T16:40:00', true, -2.4)],
    });

    const solarWind = SolarWindSchema.parse(await fetchSolarWind({}));

    expect(solarWind.densityPerCubicCentimeter).toBeNull();
  });

  it('rejects a product with no active reading', async () => {
    serve({
      wind: [wind('2026-12-01T16:40:00', false)],
      mag: [mag('2026-12-01T16:40:00', true, -2.4)],
    });

    await expect(fetchSolarWind({})).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });

  it('rejects a product that changed shape', async () => {
    serve({
      wind: [{ time_tag: 'yesterday' }],
      mag: [mag('2026-12-01T16:40:00', true, -2.4)],
    });

    await expect(fetchSolarWind({})).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });
});
