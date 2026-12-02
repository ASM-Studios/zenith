import { describe, expect, test } from 'vitest';
import { placeTimeZone } from './place-time-zone.ts';

describe('place time zone', () => {
  test.each([
    ['Paris', 48.8566, 2.3522, 'Europe/Paris'],
    ['Tromso', 69.65, 18.96, 'Europe/Oslo'],
    ['Auckland', -36.85, 174.76, 'Pacific/Auckland'],
    ['Reunion', -21.11, 55.54, 'Indian/Reunion'],
  ])('finds the zone of %s', (_name, latitude, longitude, zone) => {
    expect(placeTimeZone({ latitude, longitude })).toBe(zone);
  });
});
