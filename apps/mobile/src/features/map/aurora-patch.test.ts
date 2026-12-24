import { auroraMercatorImage, pngDataUri } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { auroraPatch } from './aurora-patch.ts';
import { screenPosition, type MapCamera } from './map-camera.ts';

const view = { width: 400, height: 300 };
const tromso = { latitude: 70, longitude: 20 };
const image = auroraMercatorImage([{ ...tromso, probabilityPercent: 90 }]);
const camera = (longitude: number, zoom: number): MapCamera => ({ center: { latitude: 70, longitude }, zoom });

function contains(patch: ReturnType<typeof auroraPatch>, x: number, y: number): boolean {
  if (patch === null) return false;
  return x >= patch.left && x <= patch.left + patch.width && y >= patch.top && y <= patch.top + patch.height;
}

describe('auroraPatch', () => {
  it.each([2, 5, 10])('covers the view at zoom %i without drawing the whole world', (zoom) => {
    const patch = auroraPatch(image, camera(20, zoom), view);

    expect(contains(patch, 0, 150)).toBe(true);
    expect(contains(patch, view.width, 150)).toBe(true);
    expect(patch?.width).toBeLessThan(view.width + 4 * ((256 * 2 ** zoom) / 360));
  });

  it('centers the cell of a forecast point on its place', () => {
    const at = camera(20, 6);
    const patch = auroraPatch(image, at, view);
    const cell = (256 * 2 ** 6) / 360;

    const { x } = screenPosition(tromso, at, view);
    const cellsFromLeft = (x - (patch?.left ?? 0)) / cell;

    expect(cellsFromLeft - Math.floor(cellsFromLeft)).toBeCloseTo(0.5, 1);
  });

  it('cuts the same columns on both sides of the date line', () => {
    const everywhere = auroraMercatorImage([{ latitude: 70, longitude: 180, probabilityPercent: 90 }]);
    const nothing = auroraMercatorImage([]);
    const east = auroraPatch(everywhere, camera(179.9, 6), view);
    const west = auroraPatch(everywhere, camera(-179.9, 6), view);

    expect(east?.uri).not.toBe(auroraPatch(nothing, camera(179.9, 6), view)?.uri);
    expect(west?.uri).not.toBe(auroraPatch(nothing, camera(-179.9, 6), view)?.uri);
  });

  it('stays transparent far from any forecast point', () => {
    const patch = auroraPatch(image, camera(-120, 6), view);
    const cell = (256 * 2 ** 6) / 360;
    const width = Math.round((patch?.width ?? 0) / cell);
    const height = Math.round((patch?.height ?? 0) / ((256 * 2 ** 6) / 512));

    expect(patch?.uri).toBe(pngDataUri({ data: new Uint8ClampedArray(width * height * 4), width, height }));
  });

  it('draws nothing before the view has a size', () => {
    expect(auroraPatch(image, camera(20, 5), { width: 0, height: 0 })).toBeNull();
  });
});
