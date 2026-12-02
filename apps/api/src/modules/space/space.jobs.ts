import {
  offersSpaceWeatherDataType,
  SPACE_WEATHER_DATA_METHODS,
  type SpaceWeatherProvider,
  type SpaceWeatherQuery,
} from '@zenith/core';
import {
  DEFAULT_PROVIDER_TIMEOUT_MS,
  DEFAULT_RETRY,
  STALE_RETENTION_SECONDS,
  withRetries,
  type RetryOptions,
} from '@zenith/weather';
import type { JobDefinition } from '../../jobs/job.ts';
import { SPACE_WEATHER_FEED_TYPES, spaceWeatherCacheKey, spaceWeatherFeeds } from './space.feeds.ts';

export function createSpaceWeatherJobs(
  provider: SpaceWeatherProvider,
  retry: RetryOptions = DEFAULT_RETRY,
): JobDefinition[] {
  return SPACE_WEATHER_FEED_TYPES.flatMap((dataType) => {
    const fetchData: ((query: SpaceWeatherQuery) => Promise<unknown>) | undefined = offersSpaceWeatherDataType(
      provider,
      dataType,
    )
      ? provider[SPACE_WEATHER_DATA_METHODS[dataType]]
      : undefined;
    if (!fetchData) {
      return [];
    }
    return {
      name: `space-weather-${dataType}`,
      everyMs: spaceWeatherFeeds[dataType].everyMs,
      async run({ cache, logger }) {
        const data = await withRetries(
          () => fetchData({ signal: AbortSignal.timeout(DEFAULT_PROVIDER_TIMEOUT_MS) }),
          retry,
        );
        const { store = (value: unknown) => value } = spaceWeatherFeeds[dataType];
        const entry = await cache.set(spaceWeatherCacheKey(dataType), store(data), STALE_RETENTION_SECONDS);
        logger.info({ dataType, providerId: provider.id }, 'space weather refreshed');
        return entry.updatedAt.toISOString();
      },
    };
  });
}
