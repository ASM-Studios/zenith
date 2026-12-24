import { screenOrigin, worldSize, wrap, type MapCamera, type MapSize } from './map-camera.ts';

export interface MapTile {
  readonly key: string;
  readonly z: number;
  readonly x: number;
  readonly y: number;
  readonly left: number;
  readonly top: number;
  readonly size: number;
}

function indexes(start: number, length: number, size: number): number[] {
  const first = Math.floor(start / size);
  const last = Math.ceil((start + length) / size) - 1;
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

export function visibleTiles(camera: MapCamera, view: MapSize): MapTile[] {
  if (view.width <= 0 || view.height <= 0) return [];
  const z = camera.zoom;
  const count = 2 ** z;
  const size = worldSize(camera.zoom) / count;
  const origin = screenOrigin(camera, view);
  const columns = indexes(origin.x, view.width, size);
  const rows = indexes(origin.y, view.height, size).filter((row) => row >= 0 && row < count);
  return rows.flatMap((row) =>
    columns.map((column) => ({
      key: `${z}/${column}/${row}`,
      z,
      x: wrap(column, count),
      y: row,
      left: column * size - origin.x,
      top: row * size - origin.y,
      size,
    })),
  );
}
