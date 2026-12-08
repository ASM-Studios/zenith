import { http, HttpResponse } from 'msw';
import currentAlerts from '../fixtures/met-norway-alerts/current.json' with { type: 'json' };

export const metAlertsUrl = 'https://api.met.no/weatherapi/metalerts/2.0/current.json';

export const metAlertsHandler = http.get(metAlertsUrl, () => HttpResponse.json(currentAlerts));

export function metAlertsWith(properties: Record<string, string>, interval: string[]) {
  const [first] = currentAlerts.features;
  return {
    ...currentAlerts,
    features: [{ ...first, properties: { ...first?.properties, ...properties }, when: { interval } }],
  };
}
