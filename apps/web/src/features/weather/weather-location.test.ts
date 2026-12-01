import { describe, expect, test } from 'vitest';
import { weatherLocation } from './weather-location.ts';

const lyon = { id: 'f1', name: 'Lyon', latitude: 45.76, longitude: 4.84 };

describe('weather location', () => {
  test('reads the coordinates and the name from the address', () => {
    const params = new URLSearchParams({ lat: '48.85', lon: '2.35', name: 'Paris' });
    expect(weatherLocation(params, [lyon])).toEqual({ name: 'Paris', latitude: 48.85, longitude: 2.35 });
  });

  test('keeps coordinates without a name', () => {
    const params = new URLSearchParams({ lat: '-33.87', lon: '151.21' });
    expect(weatherLocation(params, [])).toEqual({ name: null, latitude: -33.87, longitude: 151.21 });
  });

  test('treats an empty name as no name', () => {
    const params = new URLSearchParams({ lat: '48.85', lon: '2.35', name: '' });
    expect(weatherLocation(params, [])).toEqual({ name: null, latitude: 48.85, longitude: 2.35 });
  });

  test('falls back to the first favorite when the coordinates are out of range', () => {
    const params = new URLSearchParams({ lat: '91', lon: '2.35' });
    expect(weatherLocation(params, [lyon])).toEqual({ name: 'Lyon', latitude: 45.76, longitude: 4.84 });
  });

  test('has no location without coordinates or favorites', () => {
    expect(weatherLocation(new URLSearchParams(), [])).toBeNull();
  });
});
