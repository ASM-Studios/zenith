import type { Session } from '../src/dev/screenshot-plan.ts';
import { accountReading } from './stub-account.ts';
import { spaceWeatherReading } from './stub-space-weather.ts';
import { auroraOvalPath, auroraOvalReading } from './screenshot-aurora.ts';
import { weatherReading } from './screenshot-weather.ts';

const memberUser = { name: 'Ada Lovelace', email: 'ada@example.com', emailVerified: true };

const sampleLocations = {
  locations: [
    { id: 'paris', name: 'Paris', latitude: 48.8566, longitude: 2.3522 },
    { id: 'pic-du-midi', name: 'Pic du Midi', latitude: 42.9369, longitude: 0.1419 },
  ],
};

export function stubResponse(pathname: string, method: string, session: Session): unknown {
  if (pathname === '/api/auth/get-session') {
    return session === 'member' ? { user: memberUser } : null;
  }
  if (pathname === '/api/me/locations' && method === 'GET') {
    return sampleLocations;
  }
  if (pathname === auroraOvalPath) {
    return auroraOvalReading();
  }
  return accountReading(pathname, method) ?? spaceWeatherReading(pathname) ?? weatherReading(pathname);
}
