import type { LightPollutionGrid, WeatherProvider } from '@zenith/core';
import type { Logger } from 'pino';
import { buildApp } from '../../src/app.ts';
import { createCache } from '@zenith/cache';
import { createLogger } from '../../src/lib/logger.ts';

interface TestAppOptions {
  weatherProviders?: WeatherProvider[];
  logger?: Logger;
  lightPollutionGrid?: LightPollutionGrid;
}

export function buildTestApp({
  weatherProviders,
  logger = createLogger({ level: 'silent' }),
  lightPollutionGrid,
}: TestAppOptions = {}) {
  const store = { get: async () => null, set: async () => 'OK' };
  return buildApp({ logger, cache: createCache(store, { logger }), weatherProviders, lightPollutionGrid });
}
