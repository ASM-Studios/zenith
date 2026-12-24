import { describe, expect, it } from 'vitest';
import { cloudTiles, cloudTileUrl, isInCloudCoverage } from './cloud-tiles.ts';
import { visibleTiles } from './tile-grid.ts';

const TIME = '2026-12-24T10:00:00.000Z';

describe('cloudTileUrl', () => {
  it('asks for the exact image time over the Web Mercator box of the tile', () => {
    const url = new URL(cloudTileUrl(TIME, { z: 1, x: 1, y: 0 }));

    expect(`${url.origin}${url.pathname}`).toBe('https://view.eumetsat.int/geoserver/wms');
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      request: 'GetMap',
      version: '1.3.0',
      layers: 'mtg_fd:ir105_hrfi',
      transparent: 'true',
      width: '512',
      height: '512',
      crs: 'EPSG:3857',
      time: TIME,
    });
    const box = url.searchParams.get('bbox')?.split(',').map(Number) ?? [];
    expect(box.map(Math.round)).toEqual([0, 0, 20037508, 20037508]);
  });
});

describe('isInCloudCoverage', () => {
  it('covers Europe and Africa but neither the Pacific nor the poles', () => {
    expect(isInCloudCoverage({ z: 4, x: 8, y: 5 })).toBe(true);
    expect(isInCloudCoverage({ z: 4, x: 0, y: 8 })).toBe(false);
    expect(isInCloudCoverage({ z: 4, x: 15, y: 8 })).toBe(false);
    expect(isInCloudCoverage({ z: 4, x: 8, y: 0 })).toBe(false);
    expect(isInCloudCoverage({ z: 4, x: 8, y: 15 })).toBe(false);
  });
});

describe('cloudTiles', () => {
  it('drops the tiles of a view outside the satellite disc', () => {
    const grid = { tileSize: 512, maxTileZoom: 9 } as const;
    const pacific = { center: { latitude: 0, longitude: -150 }, zoom: 5 };
    expect(cloudTiles(visibleTiles(pacific, { width: 400, height: 300 }, grid))).toEqual([]);
  });
});
