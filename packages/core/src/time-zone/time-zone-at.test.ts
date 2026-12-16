import { describe, expect, it } from 'vitest';
import { timeZoneAt } from './time-zone-at.ts';

describe('timeZoneAt', () => {
  it.each([
    ['Paris', 48.8566, 2.3522, 'Europe/Paris'],
    ['Tokyo', 35.6762, 139.6503, 'Asia/Tokyo'],
    ['Reykjavik', 64.1466, -21.9426, 'Atlantic/Reykjavik'],
    ['Sydney', -33.8688, 151.2093, 'Australia/Sydney'],
    ['Tromso, inside the polar circle', 69.6492, 18.9553, 'Europe/Oslo'],
    ['Auckland', -36.85, 174.76, 'Pacific/Auckland'],
    ['Reunion', -21.11, 55.54, 'Indian/Reunion'],
  ])('returns the IANA zone of %s', (_name, latitude, longitude, zone) => {
    expect(timeZoneAt({ latitude, longitude })).toBe(zone);
  });

  it('returns a zone the runtime can format dates with', () => {
    const zone = timeZoneAt({ latitude: 48.8566, longitude: 2.3522 });
    expect(() => new Intl.DateTimeFormat('en', { timeZone: zone })).not.toThrow();
  });

  it('rejects a latitude outside the globe', () => {
    expect(() => timeZoneAt({ latitude: 91, longitude: 0 })).toThrow(/<=90/);
  });

  it('rejects a longitude outside the globe', () => {
    expect(() => timeZoneAt({ latitude: 0, longitude: 181 })).toThrow(/<=180/);
  });
});
