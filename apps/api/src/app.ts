import type { LightPollutionGrid, SpaceWeatherProvider, WeatherProvider } from '@zenith/core';
import Fastify from 'fastify';
import type { Logger } from 'pino';
import { accountExportRoutes } from './modules/account/account-export.routes.ts';
import { handleError } from './lib/error-handler.ts';
import { setSecurityHeaders } from './lib/security-headers.ts';
import { authRoutes } from './modules/auth/auth.routes.ts';
import { cityRoutes } from './modules/cities/cities.routes.ts';
import { instanceRoutes } from './modules/instance/instance.routes.ts';
import { locationRoutes } from './modules/favorites/locations.routes.ts';
import type { ExpoClient } from './modules/notifications/expo.client.ts';
import { runEvaluation } from './modules/notifications/evaluation.run.ts';
import { internalRoutes } from './modules/notifications/internal.routes.ts';
import { deviceRoutes } from './modules/notifications/devices.routes.ts';
import { ruleRoutes } from './modules/notifications/rules.routes.ts';
import { preferenceRoutes } from './modules/preferences/preferences.routes.ts';
import { indicatorRoutes } from './modules/indicator/indicator.routes.ts';
import { skyRoutes } from './modules/sky/sky.routes.ts';
import { spaceWeatherRoutes } from './modules/space/space.routes.ts';
import { createSpaceWeatherSource } from './modules/space/source.ts';
import { sessionSourcePreferences } from './modules/weather/weather.source-preferences.ts';
import { weatherRoutes } from './modules/weather/weather.routes.ts';
import { weatherSourceRoutes } from './modules/weather/weather.sources.routes.ts';
import type { Cache } from '@zenith/cache';
import { createWeatherService } from '@zenith/weather';

export interface AppDependencies {
  logger: Logger;
  cache: Cache;
  weatherProviders?: readonly WeatherProvider[];
  spaceWeatherSource?: SpaceWeatherProvider;
  lightPollutionGrid?: LightPollutionGrid;
  notifications?: { internalToken: string; expo: ExpoClient };
}

export function buildApp({
  logger,
  cache,
  weatherProviders = [],
  spaceWeatherSource = createSpaceWeatherSource(),
  lightPollutionGrid,
  notifications,
}: AppDependencies) {
  const app = Fastify({ loggerInstance: logger });
  const weatherService = createWeatherService({
    cache,
    providers: weatherProviders,
    logger: logger.child({ module: 'weather' }),
  });

  app.addHook('onRequest', setSecurityHeaders);
  app.setErrorHandler(handleError);
  app.decorate('cache', cache);
  app.get('/ping', async () => 'pong');
  app.register(instanceRoutes);
  app.register(authRoutes);
  app.register(cityRoutes);
  app.register(locationRoutes);
  app.register(ruleRoutes);
  app.register(deviceRoutes);
  app.register(preferenceRoutes);
  app.register(accountExportRoutes);
  app.register(weatherRoutes, { service: weatherService, sourcePreferences: sessionSourcePreferences });
  app.register(weatherSourceRoutes, { providers: weatherProviders });
  app.register(spaceWeatherRoutes, { cache, source: spaceWeatherSource });
  if (notifications) {
    app.register(internalRoutes, {
      token: notifications.internalToken,
      evaluate: () => runEvaluation({ cache, source: spaceWeatherSource, expo: notifications.expo, logger: app.log }),
    });
  }
  if (lightPollutionGrid) {
    app.register(skyRoutes, { lightPollutionGrid });
    app.register(indicatorRoutes, {
      weather: weatherService,
      cache,
      source: spaceWeatherSource,
      lightPollutionGrid,
    });
  }

  return app;
}
