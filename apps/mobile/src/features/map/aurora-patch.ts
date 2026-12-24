import { pngDataUri, type AuroraMercatorImage } from '@zenith/core';
import { screenOrigin, worldSize, wrap, type MapCamera, type MapSize } from './map-camera.ts';

interface AuroraPatch {
  readonly uri: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

const CHANNELS = 4;
const MARGIN_CELLS = 1;

export function auroraPatch(image: AuroraMercatorImage, camera: MapCamera, view: MapSize): AuroraPatch | null {
  if (view.width <= 0 || view.height <= 0) return null;
  const world = worldSize(camera.zoom);
  const cellWidth = world / image.width;
  const cellHeight = world / image.height;
  const { x, y } = screenOrigin(camera, view);
  const left = x + cellWidth / 2;
  const firstColumn = Math.floor(left / cellWidth) - MARGIN_CELLS;
  const lastColumn = Math.floor((left + view.width) / cellWidth) + MARGIN_CELLS;
  const firstRow = Math.max(0, Math.floor(y / cellHeight) - MARGIN_CELLS);
  const lastRow = Math.min(image.height - 1, Math.floor((y + view.height) / cellHeight) + MARGIN_CELLS);
  const width = lastColumn - firstColumn + 1;
  const height = lastRow - firstRow + 1;
  const data = new Uint8ClampedArray(width * height * CHANNELS);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const from = ((firstRow + row) * image.width + wrap(firstColumn + column, image.width)) * CHANNELS;
      data.set(image.data.subarray(from, from + CHANNELS), (row * width + column) * CHANNELS);
    }
  }
  return {
    uri: pngDataUri({ data, width, height }),
    left: firstColumn * cellWidth - left,
    top: firstRow * cellHeight - y,
    width: width * cellWidth,
    height: height * cellHeight,
  };
}
