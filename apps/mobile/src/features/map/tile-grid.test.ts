import { describe, expect, it } from 'vitest';
import type { MapCamera } from './map-camera.ts';
import { visibleTiles } from './tile-grid.ts';

const view = { width: 400, height: 300 };
const at = (latitude: number, longitude: number, zoom: number): MapCamera => ({
  center: { latitude, longitude },
  zoom,
});

describe('visibleTiles', () => {
  it('asks only for the tiles that touch the view', () => {
    const tiles = visibleTiles(at(0, 0, 4), view);

    expect(tiles.map(({ x, y }) => [x, y])).toEqual([
      [7, 7],
      [8, 7],
      [7, 8],
      [8, 8],
    ]);
    expect(tiles[0]).toMatchObject({ z: 4, left: -56, top: -106, size: 256 });
  });

  it('covers the whole view without a gap', () => {
    const tiles = visibleTiles(at(48.86, 2.35, 6), view);

    expect(Math.min(...tiles.map(({ left }) => left))).toBeLessThanOrEqual(0);
    expect(Math.min(...tiles.map(({ top }) => top))).toBeLessThanOrEqual(0);
    expect(Math.max(...tiles.map(({ left, size }) => left + size))).toBeGreaterThanOrEqual(400);
    expect(Math.max(...tiles.map(({ top, size }) => top + size))).toBeGreaterThanOrEqual(300);
  });

  it('repeats the world across the date line with one key per copy', () => {
    const tiles = visibleTiles(at(0, 180, 2), view);

    expect(new Set(tiles.map(({ x }) => x))).toEqual(new Set([3, 0]));
    expect(new Set(tiles.map(({ key }) => key)).size).toBe(tiles.length);
  });

  it('asks for nothing beyond the poles', () => {
    expect(visibleTiles(at(85, 0, 2), view).every(({ y }) => y >= 0)).toBe(true);
  });

  it('asks for nothing before the view has a size', () => {
    expect(visibleTiles(at(0, 0, 4), { width: 0, height: 0 })).toEqual([]);
  });
});
