import { describe, expect, it } from 'vitest';
import { FEED_OF_COUNTRY, isCountryCode, OUTLINED_COUNTRIES } from './countries.ts';
import { ZONE_COUNTRIES } from './zones.ts';

describe('MeteoAlarm countries', () => {
  it('locates every country with a feed by its outline boxes or its zones', () => {
    const located = new Set<string>([...OUTLINED_COUNTRIES, ...ZONE_COUNTRIES]);

    expect(Object.keys(FEED_OF_COUNTRY).filter((code) => !located.has(code))).toEqual([]);
  });

  it('has a feed for every country of the zone outlines', () => {
    expect(ZONE_COUNTRIES.filter((code) => !isCountryCode(code))).toEqual([]);
  });
});
