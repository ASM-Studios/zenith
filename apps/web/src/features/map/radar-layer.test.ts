import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { stubMapBrowser, tileSourcesOf } from './map-test-doubles.ts';
import { radarLayer } from './radar-layer.ts';

beforeEach(stubMapBrowser);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test.each([
  [5, '4'],
  [8, '7'],
  [10, '7'],
])('at map zoom %d the radar asks for zoom %s, never above the limit of the source', (zoom, expected) => {
  const sources = tileSourcesOf(radarLayer('https://tiles.test/{z}/{x}/{y}.png'), [48, 2], zoom);
  expect(new Set(sources.map((source) => new URL(source).pathname.split('/')[1]))).toEqual(new Set([expected]));
});
