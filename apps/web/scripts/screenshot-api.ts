import type { Page } from 'playwright';
import type { Session } from '../src/dev/screenshot-plan.ts';
import {
  auroraOvalPath,
  auroraOvalReading,
  auroraProbabilityPath,
  auroraProbabilityReading,
} from './screenshot-aurora.ts';
import { weatherReading } from './screenshot-weather.ts';

const apiPattern = /\/(api|ping)(\/|$)/;

const memberUser = { name: 'Ada Lovelace', email: 'ada@example.com', emailVerified: true };

const sampleLocations = {
  locations: [
    { id: 'paris', name: 'Paris', latitude: 48.8566, longitude: 2.3522 },
    { id: 'pic-du-midi', name: 'Pic du Midi', latitude: 42.9369, longitude: 0.1419 },
  ],
};

function bodyFor(url: URL, method: string, session: Session): unknown {
  if (url.pathname === '/api/auth/get-session') {
    return session === 'member' ? { user: memberUser } : null;
  }
  if (url.pathname === '/api/me/locations' && method === 'GET') {
    return sampleLocations;
  }
  if (url.pathname === auroraOvalPath) {
    return auroraOvalReading();
  }
  if (url.pathname === auroraProbabilityPath) {
    return auroraProbabilityReading();
  }
  return weatherReading(url.pathname) ?? {};
}

export async function mockApi(page: Page, session: Session): Promise<void> {
  await page.route(apiPattern, (route) => {
    const body = bodyFor(new URL(route.request().url()), route.request().method(), session);
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}
