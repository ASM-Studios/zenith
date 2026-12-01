import {
  KpSchema,
  offersSpaceWeatherDataType,
  ProviderInvalidResponseError,
  SPACE_WEATHER_DATA_TYPES,
} from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../../../../test/msw-server.js';
import { createSwpcProvider } from './provider.ts';

const KP_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json';

function row(time_tag: string, kp: number, observed: string) {
  return { time_tag, kp, observed, noaa_scale: null };
}

const rows = [
  row('2026-12-01T12:00:00', 0, 'observed'),
  row('2026-12-01T15:00:00', 0.67, 'estimated'),
  row('2026-12-01T18:00:00', 1.33, 'estimated'),
  row('2026-12-02T00:00:00', 5.67, 'predicted'),
];

function kpAt(now: string, body: Record<string, unknown>[] = rows) {
  server.use(http.get(KP_URL, () => HttpResponse.json(body)));
  return createSwpcProvider({ now: () => new Date(now) }).getKp?.({});
}

describe('SWPC provider', () => {
  it('declares exactly the data types it implements', () => {
    const provider = createSwpcProvider();

    const offered = SPACE_WEATHER_DATA_TYPES.filter((dataType) => offersSpaceWeatherDataType(provider, dataType));

    expect(offered).toEqual(provider.capabilities.dataTypes);
  });

  it('takes the latest reading not in the future as the current Kp, in UTC', async () => {
    const kp = await kpAt('2026-12-01T16:30:00Z');

    expect(KpSchema.parse(kp).current).toEqual({ time: '2026-12-01T15:00:00Z', kp: 0.67 });
  });

  it('forecasts the estimated and predicted entries after the current one', async () => {
    const kp = await kpAt('2026-12-01T16:30:00Z');

    expect(kp?.forecast).toEqual([
      { time: '2026-12-01T18:00:00Z', kp: 1.33, status: 'estimated' },
      { time: '2026-12-02T00:00:00Z', kp: 5.67, status: 'predicted' },
    ]);
  });

  it('never takes a predicted entry as the current Kp', async () => {
    const kp = await kpAt('2026-12-03T00:00:00Z');

    expect(kp?.current.time).toBe('2026-12-01T18:00:00Z');
  });

  it('reads the system clock unless one is given', async () => {
    server.use(http.get(KP_URL, () => HttpResponse.json([row('2000-01-01T00:00:00', 2, 'observed')])));

    const kp = await createSwpcProvider().getKp?.({});

    expect(kp?.current.kp).toBe(2);
  });

  it.each([
    ['holds no reading up to now', '2026-11-30T00:00:00Z', rows],
    ['changed shape', '2026-12-01T16:30:00Z', [{ time_tag: 'yesterday' }]],
  ])('rejects a product that %s', async (_case, now, body) => {
    await expect(kpAt(now, body)).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });
});
