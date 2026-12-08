import { describe, expect, test } from 'vitest';
import { auroraColor } from './aurora-scale.ts';
import { AURORA_TEXTURE_HEIGHT, AURORA_TEXTURE_WIDTH, auroraTexture } from './aurora-texture.ts';

const STRONG_PERCENT = 95;

function texel(data: Uint8Array, column: number, row: number): number[] {
  const offset = (row * AURORA_TEXTURE_WIDTH + column) * 4;
  return Array.from(data.subarray(offset, offset + 4));
}

function paintedColumn(longitude: number): number {
  const { data } = auroraTexture([{ longitude, latitude: 0, probabilityPercent: STRONG_PERCENT }]);
  return Array.from({ length: AURORA_TEXTURE_WIDTH }, (_, column) => column).findIndex(
    (column) => texel(data, column, 90)[3] !== 0,
  );
}

describe('auroraTexture', () => {
  test('starts fully transparent', () => {
    const image = auroraTexture([]);
    expect(image.width).toBe(AURORA_TEXTURE_WIDTH);
    expect(image.height).toBe(AURORA_TEXTURE_HEIGHT);
    expect(image.data).toHaveLength(AURORA_TEXTURE_WIDTH * AURORA_TEXTURE_HEIGHT * 4);
    expect(image.data.every((byte) => byte === 0)).toBe(true);
  });

  test('puts latitude -90 on the first row and 90 on the last', () => {
    const { data } = auroraTexture([
      { longitude: 0, latitude: -90, probabilityPercent: STRONG_PERCENT },
      { longitude: 0, latitude: 90, probabilityPercent: STRONG_PERCENT },
    ]);
    expect(texel(data, 180, 0)).toEqual([...auroraColor(STRONG_PERCENT)]);
    expect(texel(data, 180, AURORA_TEXTURE_HEIGHT - 1)).toEqual([...auroraColor(STRONG_PERCENT)]);
  });

  test('wraps longitude 180 onto column 0 and keeps -179 and 179 at the edges', () => {
    expect(paintedColumn(0)).toBe(180);
    expect(paintedColumn(180)).toBe(0);
    expect(paintedColumn(-179)).toBe(1);
    expect(paintedColumn(179)).toBe(AURORA_TEXTURE_WIDTH - 1);
  });

  test('colours each cell from its probability', () => {
    const { data } = auroraTexture([
      { longitude: 10, latitude: 65, probabilityPercent: 30 },
      { longitude: 11, latitude: 65, probabilityPercent: 70 },
    ]);
    expect(texel(data, 190, 155)).toEqual([...auroraColor(30)]);
    expect(texel(data, 191, 155)).toEqual([...auroraColor(70)]);
  });
});
