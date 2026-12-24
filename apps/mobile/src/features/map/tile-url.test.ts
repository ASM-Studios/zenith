import { BASE_MAP } from '@zenith/core';
import { expect, it } from 'vitest';
import { tileUrl } from './tile-url.ts';

it('fills the exact OpenStreetMap address', () => {
  expect(tileUrl(BASE_MAP.tileUrl, { z: 10, x: 518, y: 352 })).toBe('https://tile.openstreetmap.org/10/518/352.png');
});
