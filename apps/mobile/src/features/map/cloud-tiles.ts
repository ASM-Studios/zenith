import { CLOUDS } from '@zenith/core';
import { unproject } from './map-camera.ts';
import type { MapTile } from './tile-grid.ts';
import type { TileAddress } from './tile-url.ts';

const HALF_WORLD_METERS = 20_037_508.342789244;
const TILE_SIZE_AT_ZOOM_0 = 256;

export function isInCloudCoverage({ x, y, z }: TileAddress): boolean {
  const { south, west, north, east } = CLOUDS.bounds;
  const count = 2 ** z;
  const top = unproject({ x: 0, y: y * TILE_SIZE_AT_ZOOM_0 }, z).latitude;
  const bottom = unproject({ x: 0, y: (y + 1) * TILE_SIZE_AT_ZOOM_0 }, z).latitude;
  const left = (x / count) * 360 - 180;
  return left < east && left + 360 / count > west && bottom < north && top > south;
}

export function cloudTiles(tiles: readonly MapTile[]): MapTile[] {
  return tiles.filter(isInCloudCoverage);
}

export function cloudTileUrl(time: string, { x, y, z }: TileAddress): string {
  const span = (2 * HALF_WORLD_METERS) / 2 ** z;
  const west = x * span - HALF_WORLD_METERS;
  const north = HALF_WORLD_METERS - y * span;
  const query = {
    service: 'WMS',
    request: 'GetMap',
    version: '1.3.0',
    layers: CLOUDS.wmsLayer,
    styles: '',
    format: 'image/png',
    transparent: 'true',
    width: CLOUDS.tileSize,
    height: CLOUDS.tileSize,
    crs: 'EPSG:3857',
    bbox: [west, north - span, west + span, north].join(','),
    time,
  };
  const parameters = Object.entries(query).map(([name, value]) => `${name}=${encodeURIComponent(value)}`);
  return `${CLOUDS.wmsUrl}?${parameters.join('&')}`;
}
