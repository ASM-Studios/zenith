import {
  AlertSchema,
  offersDataType,
  ProviderInvalidResponseError,
  ProviderQuotaError,
  ProviderUnsupportedError,
  type GeoPoint,
} from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../../../test/msw-server.js';
import { createMeteoFranceVigilanceProvider } from '../src/adapters/providers/meteo-france-vigilance/provider.ts';
import { parisPhenomenonMap, vigilanceMapHandler, vigilanceMapUrl } from './mocks/meteo-france-vigilance.handlers.ts';

const MORNING = '2026-12-07T10:00:00Z';
const paris = { latitude: 48.85, longitude: 2.35 };
const marseille = { latitude: 43.3, longitude: 5.37 };
const ajaccio = { latitude: 41.92, longitude: 8.74 };
const geneva = { latitude: 46.2044, longitude: 6.1432 };

function providerAt(instant = MORNING) {
  return createMeteoFranceVigilanceProvider({ apiKey: 'portal-key', now: () => new Date(instant) });
}

async function alertsAt(location: GeoPoint, instant = MORNING) {
  return (await providerAt(instant).getAlerts?.({ location })) ?? [];
}

function answer(respond: (request: Request) => Response) {
  const requests: Request[] = [];
  server.use(
    http.get(vigilanceMapUrl, ({ request }) => {
      requests.push(request);
      return respond(request);
    }),
  );
  return requests;
}

describe('meteo-france vigilance alerts', () => {
  beforeEach(() => {
    server.use(vigilanceMapHandler);
  });

  it('turns a yellow range into a moderate alert, merged across today and tomorrow', async () => {
    expect((await alertsAt(paris)).map((alert) => AlertSchema.parse(alert))).toEqual([
      {
        id: '75-1-2026-12-07T06:00:00.000Z',
        type: 'wind',
        severity: 'moderate',
        title: 'Yellow vigilance: wind',
        description: null,
        startsAt: '2026-12-07T06:00:00.000Z',
        endsAt: '2026-12-08T03:00:00.000Z',
      },
    ]);
  });

  it('adds the coast alerts and spans a flood over its periods', async () => {
    const alerts = await alertsAt(marseille);

    expect(alerts.map(({ type, severity, startsAt, endsAt }) => [type, severity, startsAt, endsAt])).toEqual([
      ['thunderstorm', 'moderate', '2026-12-06T23:00:00.000Z', '2026-12-07T12:00:00.000Z'],
      ['flood', 'moderate', '2026-12-06T23:00:00.000Z', '2026-12-08T23:00:00.000Z'],
      ['coastal', 'moderate', '2026-12-06T23:00:00.000Z', '2026-12-07T23:00:00.000Z'],
      ['thunderstorm', 'severe', '2026-12-07T12:00:00.000Z', '2026-12-07T18:00:00.000Z'],
    ]);
    expect(alerts.at(-1)?.title).toBe('Orange vigilance: thunderstorms');
  });

  it('leaves out ranges that are already over', async () => {
    const alerts = await alertsAt(marseille, '2026-12-07T12:00:00Z');

    expect(alerts.map(({ type, severity }) => [type, severity])).toEqual([
      ['flood', 'moderate'],
      ['coastal', 'moderate'],
      ['thunderstorm', 'severe'],
    ]);
  });

  it('gives no alert for a green department or once every range is over', async () => {
    expect(await alertsAt(ajaccio)).toEqual([]);
    expect(await alertsAt(marseille, '2026-12-09T00:00:00Z')).toEqual([]);
  });

  it('maps an unknown phenomenon to other', async () => {
    answer(() => HttpResponse.json(parisPhenomenonMap(12, 4)));

    expect((await alertsAt(paris)).map(({ type, severity, title }) => [type, severity, title])).toEqual([
      ['other', 'extreme', 'Red vigilance: phenomenon 12'],
    ]);
  });

  it('sends the portal key in the apikey header', async () => {
    const requests = answer(() => HttpResponse.json(parisPhenomenonMap('1', 1)));

    await alertsAt(paris);

    expect(requests.map((request) => request.headers.get('apikey'))).toEqual(['portal-key']);
  });

  it.each([
    ['a refused key', () => new HttpResponse(null, { status: 401 }), ProviderInvalidResponseError],
    ['a colour outside the scale', () => HttpResponse.json(parisPhenomenonMap('1', 5)), ProviderInvalidResponseError],
  ])('reports %s as an invalid response', async (_case, respond, error) => {
    answer(respond);

    await expect(alertsAt(paris)).rejects.toBeInstanceOf(error);
  });

  it('reports a rate limit as a quota error', async () => {
    answer(() => new HttpResponse(null, { status: 429, headers: { 'retry-after': '30' } }));

    await expect(alertsAt(paris)).rejects.toMatchObject({ constructor: ProviderQuotaError, retryAfterSeconds: 30 });
  });

  it('refuses a covered point outside every department without calling the portal', async () => {
    const requests = answer(() => HttpResponse.json(parisPhenomenonMap('1', 1)));

    expect(offersDataType(providerAt(), 'alerts', geneva)).toBe(true);
    await expect(alertsAt(geneva)).rejects.toBeInstanceOf(ProviderUnsupportedError);
    expect(requests).toEqual([]);
  });

  it('offers alerts in France only', () => {
    const provider = providerAt();

    expect(offersDataType(provider, 'alerts', paris)).toBe(true);
    expect(offersDataType(provider, 'alerts', { latitude: 51.5, longitude: -0.12 })).toBe(false);
    expect(offersDataType(provider, 'current', paris)).toBe(false);
  });
});
