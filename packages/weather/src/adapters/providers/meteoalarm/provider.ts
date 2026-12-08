import { ProviderUnsupportedError, type WeatherProvider } from '@zenith/core';
import { alertsAt } from './alerts.map.ts';
import { METEOALARM_COVERAGE, placeOf } from './coverage.ts';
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
      const place = placeOf(location);
      if (place.countries.length === 0) {
        throw new ProviderUnsupportedError(METEOALARM_ID, 'location outside the MeteoAlarm areas');
      }
      const feeds = await Promise.all(place.countries.map((country) => source.warnings(country, signal)));
      return alertsAt(feeds.flat(), place, now());
    },
  };
}
