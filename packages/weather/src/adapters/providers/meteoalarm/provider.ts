import type { WeatherProvider } from '@zenith/core';
import { alertsAt } from './alerts.map.ts';
import { countriesAt, METEOALARM_COVERAGE } from './coverage.ts';
import { createFeedSource } from './feed-source.ts';
import { METEOALARM_ATTRIBUTION, METEOALARM_ID } from './identity.ts';

export interface MeteoAlarmOptions {
  now?: () => Date;
}

export function createMeteoAlarmProvider({ now = () => new Date() }: MeteoAlarmOptions = {}): WeatherProvider {
  const source = createFeedSource(now);
  return {
    id: METEOALARM_ID,
    attribution: METEOALARM_ATTRIBUTION,
    capabilities: { coverage: METEOALARM_COVERAGE, dataTypes: ['alerts'] },
    getAlerts: async ({ location, signal }) => {
      const feeds = await Promise.all(countriesAt(location).map((country) => source.warnings(country, signal)));
      return alertsAt(feeds.flat(), location, now());
    },
  };
}
