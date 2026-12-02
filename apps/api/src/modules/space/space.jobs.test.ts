import { ProviderUnavailableError } from '@zenith/core';
import { createStubSpaceWeatherProvider, fullAuroraGrid, stubKp } from '@zenith/core/testing';
import { createCache, type CacheOptions } from '@zenith/cache';
import { memoryStore } from '@zenith/weather/testing';
import { describe, expect, it, vi } from 'vitest';
import type { JobLogger } from '../../jobs/job.ts';
import { createSpaceWeatherJobs } from './space.jobs.ts';

const noRetry = { retries: 0, baseDelayMs: 0, sleep: () => Promise.resolve() };

function context() {
  const { data, store } = memoryStore();
  const logger = { info: vi.fn<JobLogger['info']>(), warn: vi.fn<CacheOptions['logger']['warn']>() };
  return { data, logger, cache: createCache(store, { logger }) };
}

describe('space weather jobs', () => {
  it('caches the Kp index the provider returns', async () => {
    const { data, logger, cache } = context();
    const [job] = createSpaceWeatherJobs(createStubSpaceWeatherProvider());

    await job?.run({ cache, logger });

    expect(job?.name).toBe('space-weather-kp');
    expect(JSON.parse(data.get('zenith:space-weather:kp') ?? '{}')).toMatchObject({ value: stubKp });
  });

  it('fails and leaves the cache untouched when the source is down', async () => {
    const { data, logger, cache } = context();
    const error = new ProviderUnavailableError('stub', 'down');
    const [job] = createSpaceWeatherJobs(createStubSpaceWeatherProvider({ error }), noRetry);

    await expect(job?.run({ cache, logger })).rejects.toBe(error);
    expect(data.size).toBe(0);
  });

  it('schedules only the data the provider offers', () => {
    const jobs = createSpaceWeatherJobs(createStubSpaceWeatherProvider({ dataTypes: ['flares'] }));

    expect(jobs.map((job) => job.name)).toEqual(['space-weather-flares']);
  });

  it('stores the aurora grid as a compact raster', async () => {
    const { data, logger, cache } = context();
    const provider = {
      ...createStubSpaceWeatherProvider({ dataTypes: ['auroraGrid'] }),
      getAuroraGrid: () => Promise.resolve(fullAuroraGrid(() => 0)),
    };
    const [job] = createSpaceWeatherJobs(provider);

    await job?.run({ cache, logger });

    const stored = JSON.parse(data.get('zenith:space-weather:auroraGrid') ?? '{}');
    expect(stored.value.probabilities).toHaveLength(360 * 181);
  });
});
