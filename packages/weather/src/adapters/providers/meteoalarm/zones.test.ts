import { describe, expect, it } from 'vitest';
import { zonesAt } from './zones.ts';

describe('zonesAt', () => {
  it.each([
    ['Poitiers', 46.58, 0.34, [{ code: 'FR045', country: 'FR' }]],
    ['Munich', 48.14, 11.58, [{ code: 'DE056', country: 'DE' }]],
    ['Madrid', 40.42, -3.7, [{ code: 'ES219', country: 'ES' }]],
  ])('places %s in its EMMA zone', (_city, latitude, longitude, zones) => {
    expect(zonesAt({ latitude, longitude })).toEqual(zones);
  });

  it('gives every overlapping zone of a point', () => {
    expect(zonesAt({ latitude: 48.85, longitude: 2.35 }).map(({ code }) => code)).toEqual(['FR067', 'FR101']);
  });

  it('places Irish zones in Ireland whatever their code prefix', () => {
    expect(zonesAt({ latitude: 53.35, longitude: -6.26 }).map(({ country }) => country)).toEqual(['IE']);
  });

  it('gives no zone in a country MeteoAlarm does not outline', () => {
    expect(zonesAt({ latitude: 42.5063, longitude: 1.5218 })).toEqual([]);
  });
});
