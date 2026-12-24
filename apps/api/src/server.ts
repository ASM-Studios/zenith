import { config } from './lib/config.ts';
import { client } from './db/index.ts';
import { buildApp } from './app.ts';
import { createLogger } from './lib/logger.ts';
import { redisNamespace } from './lib/redis-namespace.ts';
import { createRedis } from './lib/redis.ts';
import { readLightPollutionGrid } from './modules/sky/light-pollution.grid.ts';
import { createSpaceWeatherSource } from './modules/space/source.ts';
import { createWeatherProviders } from './modules/weather/weather.providers.ts';
import { createExpoClient } from './modules/notifications/expo.client.ts';
import { createCache } from '@zenith/cache';

const logger = createLogger({ level: config.server.logLevel });
const redis = createRedis(config.redis.url, logger);

if (config.offline) {
  logger.warn('offline mode: weather and space weather are demo data');
}

const app = buildApp({
  logger,
  cache: createCache(redis, { logger: logger.child({ module: 'cache' }), prefix: redisNamespace(config) }),
  weatherProviders: createWeatherProviders({ ...config.weather, offline: config.offline }),
  spaceWeatherSource: createSpaceWeatherSource(config),
  lightPollutionGrid: readLightPollutionGrid(),
  notifications: config.notifications.internalToken
    ? {
        internalToken: config.notifications.internalToken,
        expo: createExpoClient({ accessToken: config.notifications.expoAccessToken }),
      }
    : undefined,
});

app.addHook('onClose', async () => {
  await Promise.allSettled([client.end(), redis.quit()]);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void app.close().then(() => process.exit(0));
  });
}

try {
  await app.listen({ host: config.server.host, port: config.server.port });
} catch (error) {
  app.log.fatal(error);
  process.exit(1);
}
