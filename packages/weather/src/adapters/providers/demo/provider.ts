import { WEATHER_DATA_TYPES, type WeatherProvider } from '@zenith/core';
import { airQualityAt, pollenAt } from './air.ts';
import { alertsAt } from './alerts.ts';
import { currentAt, dailyFrom, hourlyFrom } from './forecast.ts';
import { DEMO_ATTRIBUTION, DEMO_ID } from './identity.ts';

export function createDemoWeatherProvider({ now = () => new Date() }: { now?: () => Date } = {}): WeatherProvider {
  return {
    id: DEMO_ID,
    attribution: DEMO_ATTRIBUTION,
    capabilities: { coverage: { kind: 'global' }, dataTypes: [...WEATHER_DATA_TYPES] },
    getCurrent: async ({ location }) => currentAt(location, now()),
    getHourly: async ({ location }) => hourlyFrom(location, now()),
    getDaily: async ({ location }) => dailyFrom(location, now()),
    getAirQuality: async ({ location }) => airQualityAt(location, now()),
    getPollen: async ({ location }) => pollenAt(location, now()),
    getAlerts: async () => alertsAt(now()),
  };
}
