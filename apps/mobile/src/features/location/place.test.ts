import { describe, expect, test } from 'vitest';
import { isPlace } from './place.ts';

describe('isPlace', () => {
  test('isPlace rejects out of range coordinates and an empty name', () => {
    expect(isPlace({ name: 'Abisko', latitude: 91, longitude: 0 })).toBe(false);
    expect(isPlace({ name: 'Abisko', latitude: 0, longitude: -181 })).toBe(false);
    expect(isPlace({ name: '', latitude: 0, longitude: 0 })).toBe(false);
    expect(isPlace({ name: 'Abisko', latitude: 68.35, longitude: 18.82 })).toBe(true);
  });
});
