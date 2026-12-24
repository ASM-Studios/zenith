import { ProviderUnavailableError, ProviderUnsupportedError, type WeatherProvider } from '@zenith/core';
import { createStubWeatherProvider } from '@zenith/core/testing';
import { countCalls, paris, weatherSetup } from '@zenith/weather/testing';
import { setImmediate } from 'node:timers/promises';
import { describe, expect, it, vi } from 'vitest';
import { createRunReadings, MAX_WEATHER_CALLS_PER_TYPE } from './readings.run.ts';

function setup(providers: WeatherProvider[]) {
  const { cache, clock, serviceWith } = weatherSetup();
  const logger = { error: vi.fn<(obj: object, msg: string) => void>() };
  const weather = serviceWith(providers);
  const run = () => createRunReadings({ cache, weather, logger, now: clock.now });
  return { run, clock, logger };
}

describe('createRunReadings', () => {
  it('fetches a point once, even when asked at the same time from the same weather cell', async () => {
    const { provider, calls } = countCalls(createStubWeatherProvider());
    const readings = setup([provider]).run();

    await Promise.all([
      readings.hourly(paris),
      readings.hourly({ ...paris, latitude: paris.latitude + 0.0001 }),
      readings.alerts(paris),
    ]);

    expect(calls.toSorted()).toEqual(['getAlerts', 'getHourly']);
  });

  it('bounds the weather calls in flight for a data type', async () => {
    let running = 0;
    let peak = 0;
    const provider: WeatherProvider = {
      ...createStubWeatherProvider(),
      getAlerts: async () => {
        running += 1;
        peak = Math.max(peak, running);
        await setImmediate();
        running -= 1;
        return [];
      },
    };
    const readings = setup([provider]).run();

    await Promise.all(Array.from({ length: 12 }, (_, latitude) => readings.alerts({ latitude, longitude: 0 })));

    expect(peak).toBe(MAX_WEATHER_CALLS_PER_TYPE);
  });

  it('answers alerts while every hourly call hangs', async () => {
    const provider: WeatherProvider = {
      ...createStubWeatherProvider(),
      getHourly: () => new Promise(() => undefined),
    };
    const readings = setup([provider]).run();
    for (let latitude = 0; latitude < 12; latitude += 1) {
      void readings.hourly({ latitude, longitude: 0 });
    }

    expect((await readings.alerts(paris)).status).toBe('ready');
  });

  it.each([
    ['no source covers it', []],
    [
      'the source says it does not serve it',
      [createStubWeatherProvider({ error: new ProviderUnsupportedError('stub', 'outside') })],
    ],
  ])('skips a point without an error when %s', async (_, providers) => {
    const { run, logger } = setup(providers);

    expect(await run().alerts(paris)).toEqual({ status: 'skipped' });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs a failed source once, without the point', async () => {
    const { run, logger } = setup([
      createStubWeatherProvider({ error: new ProviderUnavailableError('stub', 'HTTP 503') }),
    ]);
    const readings = run();

    const outcomes = await Promise.all([readings.alerts(paris), readings.alerts(paris)]);

    expect(outcomes).toEqual([{ status: 'failed' }, { status: 'failed' }]);
    expect(logger.error.mock.calls).toEqual([
      [{ dataType: 'alerts', providerId: 'stub', kind: 'unavailable' }, 'notification reading failed'],
    ]);
  });

  it('skips stale weather served from the cache', async () => {
    const stub = createStubWeatherProvider();
    let down = false;
    const provider: WeatherProvider = {
      ...stub,
      getAlerts: async () => {
        if (down) throw new ProviderUnavailableError('stub', 'HTTP 503');
        return [];
      },
    };
    const { run, clock } = setup([provider]);
    expect((await run().alerts(paris)).status).toBe('ready');
    down = true;
    clock.advanceSeconds(3600);

    expect(await run().alerts(paris)).toEqual({ status: 'skipped' });
  });

  it('logs an unexpected error with its cause', async () => {
    const { cache, clock } = weatherSetup();
    const logger = { error: vi.fn<(obj: object, msg: string) => void>() };
    const failure = new Error('bug');
    const weather = { get: () => Promise.reject(failure), remember: () => Promise.resolve() };

    const outcome = await createRunReadings({ cache, weather, logger, now: clock.now }).alerts(paris);

    expect(outcome).toEqual({ status: 'failed' });
    expect(logger.error).toHaveBeenCalledWith({ dataType: 'alerts', err: failure }, 'notification reading failed');
  });
});
