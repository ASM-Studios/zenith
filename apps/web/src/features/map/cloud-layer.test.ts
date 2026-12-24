import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cloudLayer } from './cloud-layer.ts';
import { stubMapBrowser, tileSourcesOf } from './map-test-doubles.ts';

beforeEach(stubMapBrowser);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('clouds are only requested inside the area the satellite sees', () => {
  const time = '2026-01-15T21:40:00Z';
  expect(tileSourcesOf(cloudLayer(time), [48, 2], 5)).not.toEqual([]);
  expect(tileSourcesOf(cloudLayer(time), [36, 140], 5)).toEqual([]);
});
