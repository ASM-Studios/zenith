import { ProviderUnsupportedError, type WeatherProvider } from '@zenith/core';
import { fetchJson } from '../shared/fetch-json.ts';
import { mapAlerts } from './alerts.map.ts';
import { DEPARTMENT_COVERAGE, locateDepartment } from './departments.ts';
import { METEO_FRANCE_VIGILANCE_ATTRIBUTION, METEO_FRANCE_VIGILANCE_ID } from './identity.ts';
import { vigilanceMapRequest } from './map.request.ts';
import { VigilanceMapSchema } from './map.schema.ts';

export interface MeteoFranceVigilanceOptions {
  apiKey: string;
  now?: () => Date;
}

export function createMeteoFranceVigilanceProvider({
  apiKey,
  now = () => new Date(),
}: MeteoFranceVigilanceOptions): WeatherProvider {
  const providerId = METEO_FRANCE_VIGILANCE_ID;
  return {
    id: providerId,
    attribution: METEO_FRANCE_VIGILANCE_ATTRIBUTION,
    capabilities: { coverage: DEPARTMENT_COVERAGE, dataTypes: ['alerts'] },
    getAlerts: async ({ location, signal }) => {
      const department = locateDepartment(location);
      if (department === null) {
        throw new ProviderUnsupportedError(providerId, 'location outside the French departments');
      }
      const request = vigilanceMapRequest(apiKey);
      const periods = await fetchJson({ providerId, ...request, schema: VigilanceMapSchema, signal });
      return mapAlerts(periods, department, now());
    },
  };
}
