import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { baseLayer } from './base-layer.ts';
import { stubMapBrowser, tileSourcesOf } from './map-test-doubles.ts';

beforeEach(stubMapBrowser);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('the background asks for the exact tile address the OpenStreetMap policy requires', () => {
  const sources = tileSourcesOf(baseLayer(), [48, 2], 5);
  expect(sources).toContain('https://tile.openstreetmap.org/5/16/11.png');
  expect(sources.every((source) => /^https:\/\/tile\.openstreetmap\.org\/5\/\d+\/\d+\.png$/.test(source))).toBe(true);
});
