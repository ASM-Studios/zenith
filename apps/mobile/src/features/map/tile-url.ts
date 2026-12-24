import type { MapTile } from './tile-grid.ts';

export type TileAddress = Pick<MapTile, 'x' | 'y' | 'z'>;

export function tileUrl(template: string, { x, y, z }: TileAddress): string {
  return template.replace('{z}', String(z)).replace('{x}', String(x)).replace('{y}', String(y));
}
