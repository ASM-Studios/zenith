import { describe, expect, it } from 'vitest';
import type { MapCamera } from './map-camera.ts';
import { visibleTiles } from './tile-grid.ts';

const base = { tileSize: 256, maxTileZoom: 10 } as const;
const radar = { tileSize: 512, maxTileZoom: 7 } as const;
const view = { width: 400, height: 300 };
const at = (latitude: number, longitude: number, zoom: number): MapCamera => ({
  center: { latitude, longitude },
  zoom,
});

describe('visibleTiles', () => {
  it('asks only for the tiles that touch the view', () => {
    const tiles = visibleTiles(at(0, 0, 4), view, base);

    expect(tiles.map(({ x, y }) => [x, y])).toEqual([
      [7, 7],
      [8, 7],
      [7, 8],
      [8, 8],
    ]);
    expect(tiles[0]).toMatchObject({ z: 4, left: -56, top: -106, size: 256 });
  });

  it('covers the whole view without a gap', () => {
    const tiles = visibleTiles(at(48.86, 2.35, 6), view, base);

    expect(Math.min(...tiles.map(({ left }) => left))).toBeLessThanOrEqual(0);
    expect(Math.min(...tiles.map(({ top }) => top))).toBeLessThanOrEqual(0);
    expect(Math.max(...tiles.map(({ left, size }) => left + size))).toBeGreaterThanOrEqual(400);
    expect(Math.max(...tiles.map(({ top, size }) => top + size))).toBeGreaterThanOrEqual(300);
  });

  it('uses one zoom level less for 512 pixel tiles', () => {
    expect(visibleTiles(at(0, 0, 4), view, radar)[0]).toMatchObject({ z: 3, size: 512 });
  });

  it('enlarges the last radar zoom level instead of asking for a deeper one', () => {
    const tiles = visibleTiles(at(48.86, 2.35, 10), view, radar);

    expect(new Set(tiles.map(({ z, size }) => `${z} ${size}`))).toEqual(new Set(['7 2048']));
  });

  it('repeats the world across the date line with one key per copy', () => {
    const tiles = visibleTiles(at(0, 180, 2), view, base);

    expect(new Set(tiles.map(({ x }) => x))).toEqual(new Set([3, 0]));
    expect(new Set(tiles.map(({ key }) => key)).size).toBe(tiles.length);
  });

  it('asks for nothing beyond the poles', () => {
    expect(visibleTiles(at(85, 0, 2), view, base).every(({ y }) => y >= 0)).toBe(true);
  });

  it('asks for nothing before the view has a size', () => {
    expect(visibleTiles(at(0, 0, 4), { width: 0, height: 0 }, base)).toEqual([]);
  });
});
