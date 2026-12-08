import {
  AlertSchema,
  offersDataType,
  ProviderInvalidResponseError,
  ProviderQuotaError,
  type GeoPoint,
} from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../../../test/msw-server.js';
import { createMetNorwayAlertsProvider } from '../src/adapters/providers/met-norway-alerts/provider.ts';
import { metAlertsHandler, metAlertsUrl, metAlertsWith } from './mocks/met-norway-alerts.handlers.ts';

const MORNING = '2026-12-09T08:00:00Z';
const tromso = { latitude: 69.649208, longitude: 18.955324 };
const allDay = ['2026-12-09T06:00:00+00:00', '2026-12-09T20:00:00+00:00'];

function providerAt(instant = MORNING, contact: string | undefined = 'ops@example.org') {
  return createMetNorwayAlertsProvider({ contact, now: () => new Date(instant) });
}

async function alertsAt(location: GeoPoint = tromso, instant = MORNING) {
  return (await providerAt(instant).getAlerts?.({ location })) ?? [];
}

function respondWith(properties: Record<string, string>, interval = allDay) {
  server.use(http.get(metAlertsUrl, () => HttpResponse.json(metAlertsWith(properties, interval))));
}

function answer(respond: (request: Request) => Response) {
  const requests: Request[] = [];
  server.use(
    http.get(metAlertsUrl, ({ request }) => {
      requests.push(request);
      return respond(request);
    }),
  );
  return requests;
}

describe('met norway alerts', () => {
  beforeEach(() => {
    server.use(metAlertsHandler);
  });

  it('turns a yellow marine gale into a moderate wind alert titled with its area', async () => {
    const [gale] = await alertsAt();

    expect(AlertSchema.parse(gale)).toEqual({
      id: '2.49.0.1.578.0.261208100000.7077_1_0',
      type: 'wind',
      severity: 'moderate',
      title: 'Gale Force, yellow level, Roest Bank',
      description: expect.stringMatching(/\S/),
      startsAt: '2026-12-09T04:00:00.000Z',
      endsAt: '2026-12-09T22:00:00.000Z',
    });
  });

  it('leaves ended warnings out and sorts the others by start', async () => {
    const alerts = await alertsAt();

    expect(alerts.map(({ title, type }) => [title, type])).toEqual([
      ['Gale Force, yellow level, Roest Bank', 'wind'],
      ['Ice, yellow level, Parts of Troendelag', 'snow-ice'],
      ['Snow, yellow level, Parts of Western Norway and Troendelag', 'snow-ice'],
    ]);
  });

  it.each([
    ['3; orange; Severe', 'severe'],
    ['4; Red; Extreme', 'extreme'],
  ])('maps the awareness level "%s" to %s', async (level, severity) => {
    respondWith({ awareness_level: level });

    expect((await alertsAt()).map((alert) => alert.severity)).toEqual([severity]);
  });

  it.each([
    ['a green level', { awareness_level: '1; green; Minor' }],
    ['an unreadable level', { awareness_level: 'yellow' }],
    ['a cancellation', { type: 'Cancel' }],
  ])('gives no alert for %s', async (_case, properties) => {
    respondWith(properties);

    expect(await alertsAt()).toEqual([]);
  });

  it('keeps a warning with no end and an empty description as open-ended without description', async () => {
    respondWith({ description: ' ' }, ['2026-12-09T06:00:00+01:00']);

    expect(await alertsAt()).toMatchObject([{ startsAt: '2026-12-09T05:00:00.000Z', endsAt: null, description: null }]);
  });

  it('asks for the English warnings at the point with 4 decimals and the contact as User-Agent', async () => {
    const requests = answer(() => HttpResponse.json({ features: [] }));

    await alertsAt();

    const url = new URL(requests[0]?.url ?? '');
    expect(Object.fromEntries(url.searchParams)).toEqual({ lat: '69.6492', lon: '18.9553', lang: 'en' });
    expect(requests[0]?.headers.get('user-agent')).toBe('zenith/1.0 ops@example.org');
  });

  it('sends no User-Agent of its own without a contact', async () => {
    const requests = answer(() => HttpResponse.json({ features: [] }));

    await createMetNorwayAlertsProvider().getAlerts?.({ location: tromso });

    expect(requests[0]?.headers.get('user-agent')).not.toMatch(/zenith/);
  });

  it('reports a rate limit as a quota error', async () => {
    answer(() => new HttpResponse(null, { status: 429 }));

    await expect(alertsAt()).rejects.toBeInstanceOf(ProviderQuotaError);
  });

  it('reports an answer without features as an invalid response', async () => {
    answer(() => HttpResponse.json({ type: 'FeatureCollection' }));

    await expect(alertsAt()).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });

  it.each([
    ['Oslo', 59.91, 10.75, true],
    ['Bergen', 60.39, 5.32, true],
    ['Kirkenes', 69.73, 30.05, true],
    ['Longyearbyen', 78.22, 15.65, true],
    ['Bodo', 67.28, 14.4, true],
    ['Gothenburg', 57.71, 11.97, false],
    ['Stockholm', 59.33, 18.07, false],
    ['Kiruna', 67.86, 20.22, false],
    ['Helsinki', 60.17, 24.94, false],
    ['Murmansk', 68.97, 33.08, false],
    ['Paris', 48.85, 2.35, false],
  ])('covers %s: %s', (_city, latitude, longitude, covered) => {
    expect(offersDataType(providerAt(), 'alerts', { latitude, longitude })).toBe(covered);
  });

  it('offers alerts only', () => {
    expect(offersDataType(providerAt(), 'current', { latitude: 59.91, longitude: 10.75 })).toBe(false);
  });
});
