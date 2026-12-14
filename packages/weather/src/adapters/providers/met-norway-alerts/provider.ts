import type { WeatherProvider } from '@zenith/core';
import { MET_NORWAY_ATTRIBUTION } from '../met-norway/identity.ts';
import { metNorwayUserAgent } from '../met-norway/user-agent.ts';
import { countryCoverage } from '../shared/country-coverage.ts';
import { fetchJson } from '../shared/fetch-json.ts';
import { mapAlerts } from './alerts.map.ts';
import { alertsRequest } from './alerts.request.ts';
import { MetAlertsSchema } from './alerts.schema.ts';
import { MET_NORWAY_ALERTS_ID } from './identity.ts';

export interface MetNorwayAlertsOptions {
  contact?: string;
  now?: () => Date;
}

export function createMetNorwayAlertsProvider({
  contact,
  now = () => new Date(),
}: MetNorwayAlertsOptions = {}): WeatherProvider {
  const providerId = MET_NORWAY_ALERTS_ID;
  const userAgent = metNorwayUserAgent(contact);
  return {
    id: providerId,
    attribution: MET_NORWAY_ATTRIBUTION,
    capabilities: { coverage: countryCoverage('NO'), dataTypes: ['alerts'] },
    getAlerts: async ({ location, signal }) => {
      const request = alertsRequest(location, userAgent);
      const metAlerts = await fetchJson({ providerId, ...request, schema: MetAlertsSchema, signal });
      return mapAlerts(metAlerts, now());
    },
  };
}
