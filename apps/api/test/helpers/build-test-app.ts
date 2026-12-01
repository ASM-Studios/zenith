import type { WeatherProvider } from '@zenith/core';
import type { Logger } from 'pino';
import { buildApp } from '../../src/app.ts';
import { createCache } from '@zenith/weather';
import { createLogger } from '../../src/lib/logger.ts';

interface TestAppOptions {
  weatherProviders?: WeatherProvider[];
  logger?: Logger;
}

export function buildTestApp({ weatherProviders, logger = createLogger({ level: 'silent' }) }: TestAppOptions = {}) {
  const store = { get: async () => null, set: async () => 'OK' };
  return buildApp({ logger, cache: createCache(store, { logger }), weatherProviders });
}
