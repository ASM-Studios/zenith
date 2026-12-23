import { createCache } from '@zenith/cache';
import { ProviderUnavailableError, rasterizeAuroraGrid, type Alert, type WeatherProvider } from '@zenith/core';
import { createStubWeatherProvider, fullAuroraGrid, stubAlerts, stubKp } from '@zenith/core/testing';
import { createWeatherService } from '@zenith/weather';
import { countCalls, memoryStore } from '@zenith/weather/testing';
import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { client, db } from '../../src/db/index.ts';
import { location, notificationDevice, notificationRule, user } from '../../src/db/schema/index.ts';
import { runEvaluation } from '../../src/modules/notifications/evaluation.run.ts';
import { createExpoClient } from '../../src/modules/notifications/expo.client.ts';
import { readLightPollutionGrid } from '../../src/modules/sky/light-pollution.grid.ts';
import { spaceWeatherCacheKey, type SpaceWeatherFeedType } from '../../src/modules/space/space.feeds.ts';
import { server } from '../../../../test/msw-server.ts';
import { recordingExpoHandler } from '../mocks/expo.handlers.ts';
import { resetDb } from '../helpers/reset-db.ts';

const now = () => new Date('2026-01-15T00:30:00Z');
const twoHoursAgo = new Date('2026-01-14T22:30:00Z');
const namibia = { latitude: -25.1234, longitude: 16.4321 };
const chile = { latitude: -24.5678, longitude: -70.4321 };
const lightPollutionGrid = readLightPollutionGrid();
const windInForce: Alert = { ...stubAlerts[0], severity: 'severe', startsAt: '2026-01-14T20:00:00Z' };

type RuleValues = Pick<typeof notificationRule.$inferInsert, 'kind' | 'threshold' | 'minSeverity'>;

const indicatorAt = (threshold: number): RuleValues => ({ kind: 'indicator_at_least', threshold });
const warningAt = (minSeverity: Alert['severity']): RuleValues => ({ kind: 'warning_at_least', minSeverity });
const kpAt = (threshold: number): RuleValues => ({ kind: 'kp_at_least', threshold });

async function subscribe(id: string, rule: RuleValues, point = namibia) {
  await db.insert(user).values({ id, name: id, email: `${id}@example.com` });
  await db.insert(notificationDevice).values({ userId: id, expoPushToken: `ExpoPushToken[${id}]`, platform: 'ios' });
  const [place] = await db
    .insert(location)
    .values({ userId: id, name: `${id} camp`, ...point })
    .returning({ id: location.id });
  const locationId = rule.kind === 'kp_at_least' ? null : place.id;
  await db.insert(notificationRule).values({ ...rule, userId: id, locationId });
}

function alertsProvider(getAlerts: WeatherProvider['getAlerts']): WeatherProvider {
  return { ...createStubWeatherProvider(), getAlerts };
}

async function setup(provider = alertsProvider(async () => [windInForce])) {
  const logger = {
    warn: vi.fn<(obj: object, msg: string) => void>(),
    error: vi.fn<(obj: object, msg: string) => void>(),
  };
  const cache = createCache(memoryStore().store, { logger, now });
  const weather = createWeatherService({
    cache,
    providers: [provider],
    logger,
    now,
    retry: { sleep: () => Promise.resolve() },
  });
  const { handler, requests } = recordingExpoHandler();
  server.use(handler);
  const store = (feed: SpaceWeatherFeedType, value: unknown, updatedAt = now()) =>
    cache.set(spaceWeatherCacheKey(feed), value, 86_400, updatedAt);
  const storeRaster = (updatedAt?: Date) =>
    store('auroraGrid', rasterizeAuroraGrid(fullAuroraGrid(() => 60)), updatedAt);
  await store('kp', stubKp);
  await storeRaster();
  const evaluateWithoutGrid = () => runEvaluation({ cache, weather, expo: createExpoClient(), logger, now });
  const evaluate = () => runEvaluation({ cache, weather, lightPollutionGrid, expo: createExpoClient(), logger, now });
  const recipients = () =>
    requests
      .flat()
      .map((message) => message.to.slice('ExpoPushToken['.length, -1))
      .toSorted();
  return { evaluate, evaluateWithoutGrid, recipients, requests, logger, store, storeRaster };
}

beforeEach(resetDb);

afterAll(() => client.end());

describe('indicator and warning rules', () => {
  it.each([
    ['indicator', indicatorAt(5), /^Aurora indicator at [\d.]+%$/],
    ['warning', warningAt('moderate'), /^Severe weather warning$/],
  ])('pushes a matching %s rule once over two runs', async (_, rule, title) => {
    const { evaluate, requests } = await setup();
    await subscribe('ada', rule);

    const first = await evaluate();
    const second = await evaluate();

    expect(first.sent).toBe(1);
    expect(second).toMatchObject({ sent: 0, cooldown: 1 });
    expect(requests).toEqual([
      [{ to: 'ExpoPushToken[ada]', title: expect.stringMatching(title), body: expect.stringContaining('ada camp') }],
    ]);
  });

  it('stays silent below the indicator threshold and the minimum severity', async () => {
    const { evaluate, recipients } = await setup();
    await subscribe('ada', indicatorAt(100));
    await subscribe('bob', warningAt('extreme'));

    const summary = await evaluate();

    expect(summary).toMatchObject({ sent: 0, skipped: 0, errored: 0 });
    expect(recipients()).toEqual([]);
  });

  it('stays silent for a warning that has not started', async () => {
    const { evaluate, recipients } = await setup(alertsProvider(async () => stubAlerts));
    await subscribe('ada', warningAt('minor'));

    await evaluate();

    expect(recipients()).toEqual([]);
  });

  it('loads one reading for the rules of every user at the same point', async () => {
    const { provider, calls } = countCalls(alertsProvider(async () => [windInForce]));
    const { evaluate, recipients } = await setup(provider);
    await subscribe('ada', warningAt('moderate'));
    await subscribe('bob', warningAt('severe'));
    await subscribe('cyd', indicatorAt(5));

    await evaluate();

    expect(calls.toSorted()).toEqual(['getAlerts', 'getHourly']);
    expect(recipients()).toEqual(['ada', 'bob', 'cyd']);
  });

  it('still pushes the other kinds when the Kp is stale', async () => {
    const { evaluate, recipients, store } = await setup();
    await store('kp', stubKp, twoHoursAgo);
    await subscribe('ada', kpAt(1));
    await subscribe('bob', indicatorAt(5));
    await subscribe('cyd', warningAt('moderate'));

    const summary = await evaluate();

    expect(summary).toMatchObject({ sent: 2, skipped: 1 });
    expect(recipients()).toEqual(['bob', 'cyd']);
  });

  it('still pushes the other rules when one location fails, without logging where', async () => {
    const provider = alertsProvider(async ({ location: point }) => {
      if (point.longitude < 0) throw new ProviderUnavailableError('stub', 'HTTP 503');
      return [windInForce];
    });
    const { evaluate, recipients, logger } = await setup(provider);
    await subscribe('ada', warningAt('moderate'), chile);
    await subscribe('bob', warningAt('moderate'));
    await subscribe('cyd', kpAt(4));

    const summary = await evaluate();

    expect(summary).toMatchObject({ sent: 2, errored: 1 });
    expect(recipients()).toEqual(['bob', 'cyd']);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(logger.error.mock.calls)).not.toMatch(/24\.5|70\.4|ExpoPushToken|ada camp/);
  });

  it('skips indicator rules without fetching a forecast while the aurora grid is stale', async () => {
    const { provider, calls } = countCalls(createStubWeatherProvider());
    const { evaluate, storeRaster } = await setup(provider);
    await storeRaster(twoHoursAgo);
    await subscribe('ada', indicatorAt(0));

    expect(await evaluate()).toMatchObject({ sent: 0, skipped: 1 });
    expect(calls).toEqual([]);
  });

  it('skips indicator rules when the server has no light-pollution grid', async () => {
    const { evaluateWithoutGrid } = await setup();
    await subscribe('ada', indicatorAt(0));

    expect(await evaluateWithoutGrid()).toMatchObject({ sent: 0, skipped: 1 });
  });

  it('counts an indicator rule as errored when its forecast fails', async () => {
    const { evaluate } = await setup(
      createStubWeatherProvider({ error: new ProviderUnavailableError('stub', 'HTTP 503') }),
    );
    await subscribe('ada', indicatorAt(0));

    expect(await evaluate()).toMatchObject({ sent: 0, errored: 1 });
  });

  it('skips an indicator rule when the current hour has no score', async () => {
    const { evaluate } = await setup({ ...createStubWeatherProvider(), getHourly: async () => [] });
    await subscribe('ada', indicatorAt(0));

    expect(await evaluate()).toMatchObject({ sent: 0, skipped: 1 });
  });

  it('never fires a disabled rule nor one whose location was deleted', async () => {
    const { evaluate, recipients } = await setup();
    await subscribe('ada', warningAt('minor'));
    await subscribe('bob', warningAt('minor'));
    await db.update(notificationRule).set({ enabled: false }).where(eq(notificationRule.userId, 'ada'));
    await db.delete(location).where(eq(location.userId, 'bob'));

    const summary = await evaluate();

    expect(summary).toMatchObject({ sent: 0, skipped: 0 });
    expect(recipients()).toEqual([]);
  });

  it('does not push when the location is deleted while its alerts are loading', async () => {
    const provider = alertsProvider(async () => {
      await db.delete(location);
      return [windInForce];
    });
    const { evaluate, recipients } = await setup(provider);
    await subscribe('ada', warningAt('minor'));

    await evaluate();

    expect(recipients()).toEqual([]);
  });
});
