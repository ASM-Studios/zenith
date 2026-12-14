import type { GeoPoint, WeatherDataType, WeatherProvider } from '@zenith/core';
import type { Cache, WarnLogger } from '@zenith/cache';
import { isFresh, retentionSeconds, roundLocation, weatherCacheKey } from '../domain/cache-policy.ts';
import { weatherDataSchemas } from '../domain/data.ts';
import { NoWeatherProviderError, WeatherSourceError } from '../domain/errors.ts';
import { createQuotaGuard } from './quota.ts';
import { recoverFromProviderError } from '../domain/recovery.ts';
import { toWeatherReading, type WeatherReading } from '../domain/reading.ts';
import { createWeatherRegistry } from '../domain/registry.ts';
import { DEFAULT_RETRY, type RetryOptions } from './retry.ts';
import { createUpstream } from './upstream.ts';

export const DEFAULT_PROVIDER_TIMEOUT_MS = 10_000;

function isRefusal(error: unknown): error is WeatherSourceError {
  return error instanceof WeatherSourceError && error.kind === 'unsupported';
}

export interface WeatherServiceOptions {
  cache: Cache;
  providers: readonly WeatherProvider[];
  logger: WarnLogger;
  now?: () => Date;
  timeoutMs?: number;
  retry?: Partial<RetryOptions>;
  dailyCallWarning?: number;
}

export interface WeatherService {
  get(dataType: WeatherDataType, location: GeoPoint, preferredIds?: readonly string[]): Promise<WeatherReading>;
  remember(dataType: WeatherDataType, location: GeoPoint, reading: WeatherReading): Promise<void>;
}

export function createWeatherService(options: WeatherServiceOptions): WeatherService {
  const { cache, logger, now = () => new Date(), timeoutMs = DEFAULT_PROVIDER_TIMEOUT_MS } = options;
  const registry = createWeatherRegistry(options.providers);
  const quota = createQuotaGuard(cache, { logger, now, dailyCallWarning: options.dailyCallWarning });
  const upstream = createUpstream({ quota, timeoutMs, retry: { ...DEFAULT_RETRY, ...options.retry } });

  async function readFrom(provider: WeatherProvider, dataType: WeatherDataType, point: GeoPoint) {
    const key = weatherCacheKey(provider.id, dataType, point);
    const cached = await cache.get(key, weatherDataSchemas[dataType]);
    if (cached && isFresh(dataType, cached.updatedAt, now())) {
      return toWeatherReading(provider, cached, 'fresh');
    }
    try {
      const data = await upstream.fetch(provider, dataType, point);
      return toWeatherReading(provider, await cache.set(key, data, retentionSeconds(dataType)), 'fresh');
    } catch (error) {
      logger.warn({ err: error, providerId: provider.id, dataType }, 'weather provider call failed');
      return recoverFromProviderError(error, provider, cached);
    }
  }

  async function readFirst(
    candidates: readonly WeatherProvider[],
    dataType: WeatherDataType,
    point: GeoPoint,
    refusal: Error,
  ): Promise<WeatherReading> {
    const [provider, ...rest] = candidates;
    if (!provider) {
      throw refusal;
    }
    try {
      return await readFrom(provider, dataType, point);
    } catch (error) {
      if (!isRefusal(error)) {
        throw error;
      }
      return readFirst(rest, dataType, point, error);
    }
  }

  return {
    get(dataType, location, preferredIds = []) {
      const point = roundLocation(location);
      const candidates = registry.candidates(dataType, point, preferredIds);
      return readFirst(candidates, dataType, point, new NoWeatherProviderError(dataType));
    },

    async remember(dataType, location, reading) {
      const key = weatherCacheKey(reading.provider.id, dataType, roundLocation(location));
      await cache.set(key, reading.data, retentionSeconds(dataType), reading.updatedAt);
    },
  };
}
