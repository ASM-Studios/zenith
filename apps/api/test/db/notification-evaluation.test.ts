import { createCache } from '@zenith/cache';
import { rasterizeAuroraGrid, type WeatherProvider } from '@zenith/core';
import {
  createStubWeatherProvider,
  fullAuroraGrid,
  stubAlerts,
  stubHourlyForecast,
  stubKp,
} from '@zenith/core/testing';
import { memoryStore } from '@zenith/weather/testing';
import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app.ts';
import { client, db } from '../../src/db/index.ts';
import { location, notificationDevice, notificationRule } from '../../src/db/schema/index.ts';
import { createLogger } from '../../src/lib/logger.ts';
import { claimRule, releaseClaim } from '../../src/modules/notifications/rules.claim.ts';
import { createExpoClient } from '../../src/modules/notifications/expo.client.ts';
import { spaceWeatherCacheKey } from '../../src/modules/space/space.feeds.ts';
import { readLightPollutionGrid } from '../../src/modules/sky/light-pollution.grid.ts';
import { server } from '../../../../test/msw-server.ts';
import { expoDownHandler, recordingExpoHandler } from '../mocks/expo.handlers.ts';
import { resetDb } from '../helpers/reset-db.ts';
import { signUpWithCookie } from '../helpers/session.ts';

const token = 'i'.repeat(32);
const logger = createLogger({ level: 'silent' });
const cache = createCache(memoryStore().store, { logger });
const app = buildApp({ logger, cache, notifications: { internalToken: token, expo: createExpoClient() } });

const evaluate = (headers: Record<string, string> = { 'x-internal-token': token }) =>
  app.inject({ method: 'POST', url: '/internal/notifications/evaluate', headers });

async function account(email: string, rule: { threshold: number }, pushTokens: string[]) {
  const cookie = await signUpWithCookie(app, email);
  await app.inject({
    method: 'POST',
    url: '/api/me/notification-rules',
    headers: { cookie },
    payload: { kind: 'kp_at_least', ...rule },
  });
  await Promise.all(
    pushTokens.map((pushToken) =>
      app.inject({
        method: 'POST',
        url: '/api/me/notification-devices',
        headers: { cookie },
        payload: { token: pushToken, platform: 'ios' },
      }),
    ),
  );
}

const sentTo = (requests: { to: string }[][]) => requests.flat().map((message) => message.to);

beforeEach(async () => {
  await resetDb();
  await cache.set(spaceWeatherCacheKey('kp'), stubKp, 3600);
});

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('notification evaluation', () => {
  it('rejects a call without the internal token', async () => {
    expect((await evaluate({})).statusCode).toBe(401);
    expect((await evaluate({ 'x-internal-token': 'wrong' })).statusCode).toBe(401);
  });

  it('does not register the route without a configured token', async () => {
    const open = buildApp({ logger, cache });

    const response = await open.inject({ method: 'POST', url: '/internal/notifications/evaluate' });

    expect(response.statusCode).toBe(404);
    await open.close();
  });

  it('pushes once to every device of a matching rule', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]', 'ExpoPushToken[b]']);

    const response = await evaluate();

    expect(response.json().summary.sent).toBe(1);
    expect(sentTo(requests).toSorted()).toEqual(['ExpoPushToken[a]', 'ExpoPushToken[b]']);
  });

  it('stays silent when the Kp is below the threshold', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 6 }, ['ExpoPushToken[a]']);

    await evaluate();

    expect(requests).toHaveLength(0);
  });

  it('does not push again during the cooldown', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]']);

    await evaluate();
    const second = await evaluate();

    expect(requests).toHaveLength(1);
    expect(second.json().summary.cooldown).toBe(1);
  });

  it('pushes again once the cooldown has elapsed', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]']);
    await evaluate();
    await db.update(notificationRule).set({ lastNotifiedAt: new Date(Date.now() - 181 * 60_000) });

    await evaluate();

    expect(requests).toHaveLength(2);
  });

  it('skips disabled rules', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]']);
    await db.update(notificationRule).set({ enabled: false });

    await evaluate();

    expect(requests).toHaveLength(0);
  });

  it('releases the claim when Expo is down so the next run retries', async () => {
    server.use(expoDownHandler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]']);

    const failed = await evaluate();
    const [rule] = await db.select().from(notificationRule);

    expect(failed.json().summary.errored).toBe(1);
    expect(rule.lastNotifiedAt).toBeNull();
  });

  it('keeps the claim when only some devices fail', async () => {
    const { handler } = recordingExpoHandler({ errorFor: { 'ExpoPushToken[b]': 'MessageRateExceeded' } });
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]', 'ExpoPushToken[b]']);

    await evaluate();
    const [rule] = await db.select().from(notificationRule);

    expect(rule.lastNotifiedAt).not.toBeNull();
  });

  it('releases the claim when every device fails', async () => {
    const { handler } = recordingExpoHandler({ errorFor: { 'ExpoPushToken[a]': 'MessageRateExceeded' } });
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]']);

    const response = await evaluate();
    const [rule] = await db.select().from(notificationRule);

    expect(response.json().summary.failed).toBe(1);
    expect(rule.lastNotifiedAt).toBeNull();
  });

  it('releases the claim and sends nothing when the user has no device', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, []);

    const response = await evaluate();
    const [rule] = await db.select().from(notificationRule);

    expect(response.json().summary.no_device).toBe(1);
    expect(requests).toHaveLength(0);
    expect(rule.lastNotifiedAt).toBeNull();
  });

  it('deletes the devices Expo reports as unregistered', async () => {
    const { handler } = recordingExpoHandler({ errorFor: { 'ExpoPushToken[gone]': 'DeviceNotRegistered' } });
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]', 'ExpoPushToken[gone]']);

    await evaluate();
    const devices = await db.select().from(notificationDevice);

    expect(devices.map((device) => device.expoPushToken)).toEqual(['ExpoPushToken[a]']);
  });

  it('evaluates indicator and warning rules with the weather and the grid of the app', async () => {
    const hourAgo = new Date(Date.now() - 3600_000).toISOString();
    const thisHour = new Date(Math.floor(Date.now() / 3600_000) * 3600_000).toISOString();
    const inAnHour = new Date(Date.now() + 3600_000).toISOString();
    const provider: WeatherProvider = {
      ...createStubWeatherProvider(),
      getHourly: async () => [{ ...stubHourlyForecast[0], time: thisHour }],
      getAlerts: async () => [{ ...stubAlerts[0], startsAt: hourAgo, endsAt: null }],
    };
    const raster = { ...rasterizeAuroraGrid(fullAuroraGrid(() => 60)), forecastTime: inAnHour };
    await cache.set(spaceWeatherCacheKey('auroraGrid'), raster, 3600);
    const weatherApp = buildApp({
      logger,
      cache,
      weatherProviders: [provider],
      lightPollutionGrid: readLightPollutionGrid(),
      notifications: { internalToken: token, expo: createExpoClient() },
    });
    server.use(recordingExpoHandler().handler);
    await account('ada@example.com', { threshold: 9 }, ['ExpoPushToken[a]']);
    const [{ userId }] = await db.select().from(notificationRule);
    const [{ id: locationId }] = await db
      .insert(location)
      .values({ userId, name: 'Camp', latitude: 48.85, longitude: 2.35 })
      .returning();
    await db.insert(notificationRule).values([
      { userId, locationId, kind: 'indicator_at_least', threshold: 0 },
      { userId, locationId, kind: 'warning_at_least', minSeverity: 'moderate' },
    ]);

    const response = await weatherApp.inject({
      method: 'POST',
      url: '/internal/notifications/evaluate',
      headers: { 'x-internal-token': token },
    });

    expect(response.json().summary).toMatchObject({ sent: 2, skipped: 0, errored: 0 });
    await weatherApp.close();
  });

  it('skips the run when the cached Kp is stale', async () => {
    const stale = createCache(memoryStore().store, { logger, now: () => new Date(Date.now() - 2 * 3600_000) });
    await stale.set(spaceWeatherCacheKey('kp'), stubKp, 86_400);
    const staleApp = buildApp({
      logger,
      cache: stale,
      notifications: { internalToken: token, expo: createExpoClient() },
    });
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 1 }, ['ExpoPushToken[a]']);

    const response = await staleApp.inject({
      method: 'POST',
      url: '/internal/notifications/evaluate',
      headers: { 'x-internal-token': token },
    });

    expect(response.json().summary.skipped).toBe(1);
    expect(requests).toHaveLength(0);
    await staleApp.close();
  });
});

describe('rule claims', () => {
  it('lets one of two concurrent runs claim the rule', async () => {
    const { handler, requests } = recordingExpoHandler();
    server.use(handler);
    await account('ada@example.com', { threshold: 4 }, ['ExpoPushToken[a]']);

    await Promise.all([evaluate(), evaluate()]);

    expect(requests).toHaveLength(1);
  });

  it('restores the previous notification time when releasing a claim', async () => {
    await account('ada@example.com', { threshold: 4 }, []);
    const previous = new Date(Date.now() - 181 * 60_000);
    await db.update(notificationRule).set({ lastNotifiedAt: previous });
    const claim = await claimRule((await db.select().from(notificationRule))[0].id);

    await releaseClaim(claim!);
    const [after] = await db.select().from(notificationRule);

    expect(after.lastNotifiedAt?.getTime()).toBe(previous.getTime());
  });

  it('does not overwrite a newer claim when releasing an older one', async () => {
    await account('ada@example.com', { threshold: 4 }, []);
    const [rule] = await db.select().from(notificationRule);
    const older = await claimRule(rule.id);
    await db.update(notificationRule).set({ lastNotifiedAt: new Date(Date.now() - 181 * 60_000) });
    await claimRule(rule.id);

    await releaseClaim(older!);
    const [after] = await db.select().from(notificationRule).where(eq(notificationRule.id, rule.id));

    expect(after.lastNotifiedAt?.getTime()).toBeGreaterThan(Date.now() - 60_000);
  });
});
