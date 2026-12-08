import {
  AlertSchema,
  offersDataType,
  ProviderInvalidResponseError,
  ProviderUnsupportedError,
  type GeoPoint,
} from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { server } from '../../../test/msw-server.js';
import { createMeteoAlarmProvider } from '../src/adapters/providers/meteoalarm/provider.ts';
import { meteoAlarmFeedUrl, meteoAlarmHandler } from './mocks/meteoalarm.handlers.ts';

const MORNING = '2026-12-09T08:00:00Z';
const stockholm = { latitude: 59.33, longitude: 18.07 };
const gothenburg = { latitude: 57.71, longitude: 11.97 };
const oslo = { latitude: 59.91, longitude: 10.75 };
const bergen = { latitude: 60.39, longitude: 5.32 };
const svinesund = { latitude: 59.05, longitude: 11.2 };
const uppsala = { latitude: 59.86, longitude: 17.64 };
const poitiers = { latitude: 46.58, longitude: 0.34 };
const munich = { latitude: 48.14, longitude: 11.58 };
const andorra = { latitude: 42.5063, longitude: 1.5218 };

function providerAt(instant = MORNING) {
  return createMeteoAlarmProvider({ now: () => new Date(instant) });
}

async function alertsAt(location: GeoPoint, instant = MORNING) {
  return (await providerAt(instant).getAlerts?.({ location })) ?? [];
}

function requestedFeeds() {
  const feeds: string[] = [];
  server.events.on('request:start', ({ request }) => {
    feeds.push(new URL(request.url).pathname.split('/').at(-1) ?? '');
  });
  return feeds;
}

describe('meteoalarm alerts', () => {
  beforeEach(() => {
    server.use(meteoAlarmHandler);
    return () => server.events.removeAllListeners();
  });

  it('returns the English part of the one current warning holding the point, skipping cancelled, green, expired and malformed ones', async () => {
    expect((await alertsAt(stockholm)).map((alert) => AlertSchema.parse(alert))).toEqual([
      {
        id: '2.49.0.0.752.0.SE.1',
        type: 'wind',
        severity: 'moderate',
        title: 'Wind, yellow level, Stockholm county',
        description: 'Wind expected in Stockholm county.',
        startsAt: '2026-12-09T05:00:00.000Z',
        endsAt: '2026-12-09T19:00:00.000Z',
      },
    ]);
  });

  it('keeps the update of a warning and drops the warning it replaces', async () => {
    expect(await alertsAt(gothenburg)).toMatchObject([
      { id: '2.49.0.0.752.0.SE.3', type: 'rain', severity: 'severe', endsAt: '2026-12-10T05:00:00.000Z' },
    ]);
  });

  it('matches any polygon of a warning area', async () => {
    expect((await alertsAt(oslo)).map(({ title }) => title)).toEqual(['Ice, orange level, Oslo and Bergen']);
    expect((await alertsAt(bergen)).map(({ id }) => id)).toEqual(['2.49.0.0.578.0.NO.1']);
  });

  it('judges expiry on the current time by default', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date('2026-12-09T20:00:00Z'));
      expect(await createMeteoAlarmProvider().getAlerts?.({ location: stockholm })).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('gives no alert outside every warning polygon', async () => {
    expect(await alertsAt(uppsala)).toEqual([]);
  });

  it('asks every country whose area reaches a border point', async () => {
    const feeds = requestedFeeds();

    const alerts = await alertsAt(svinesund);

    expect(feeds.toSorted()).toEqual(['feeds-norway', 'feeds-sweden']);
    expect(alerts.map(({ type }) => type)).toEqual(['coastal']);
  });

  it('matches a coded area through the NUTS3 alias of the point zone, asking only that country', async () => {
    const feeds = requestedFeeds();

    const alerts = await alertsAt(poitiers);

    expect(alerts).toMatchObject([{ id: '2.49.0.0.250.0.FR.1', type: 'wind', title: 'Wind, yellow level, Vienne' }]);
    expect(feeds).toEqual(['feeds-france']);
  });

  it('matches a German warning through the EMMA zone of the point', async () => {
    expect(await alertsAt(munich)).toMatchObject([{ type: 'cold', title: 'Frost, yellow level, Stadt Muenchen' }]);
  });

  it('refuses a point in no country it serves, so another source can answer', async () => {
    await expect(alertsAt(andorra)).rejects.toBeInstanceOf(ProviderUnsupportedError);
  });

  it('reports a feed without warnings as an invalid response', async () => {
    server.use(http.get(meteoAlarmFeedUrl, () => HttpResponse.json({ updated: 'now' })));

    await expect(alertsAt(stockholm)).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });

  it.each([
    ['Stockholm', 59.33, 18.07, true],
    ['London', 51.51, -0.13, true],
    ['Zurich', 47.37, 8.54, true],
    ['Geneva', 46.2, 6.14, true],
    ['Kyiv', 50.45, 30.52, true],
    ['Reykjavik', 64.15, -21.94, true],
    ['Paris', 48.85, 2.35, true],
    ['Madrid', 40.42, -3.7, true],
    ['Munich', 48.14, 11.58, true],
    ['the Atlantic', 45, -20, false],
    ['New York', 40.71, -74.01, false],
  ])('covers %s: %s', (_city, latitude, longitude, covered) => {
    expect(offersDataType(providerAt(), 'alerts', { latitude, longitude })).toBe(covered);
  });
});
