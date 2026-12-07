import { describe, expect, it } from 'vitest';
import type { City } from './city.ts';
import { cityDetail } from './city-detail.ts';

const montreal: City = { id: 1, name: 'Montréal', country: 'CA', region: 'Quebec', latitude: 45.5, longitude: -73.6 };

describe('cityDetail', () => {
  it('joins the region and the country name in the given language', () => {
    expect(cityDetail(montreal, 'fr')).toBe('Quebec, Canada');
  });

  it('shows only the country name when there is no region', () => {
    expect(cityDetail({ ...montreal, region: null }, 'en')).toBe('Canada');
  });
});
