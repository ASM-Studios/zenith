import type { AuroraGridPoint } from '@zenith/core';
import { auroraColor } from './aurora-scale.ts';
import { lonLatToUv } from './geo-uv.ts';
import type { OverlayImage } from './globe-scene.ts';

export const AURORA_TEXTURE_WIDTH = 360;
export const AURORA_TEXTURE_HEIGHT = 181;

const CHANNELS = 4;

function texelOffset(longitude: number, latitude: number): number {
  const { u, v } = lonLatToUv(longitude, latitude);
  const column = Math.round(u * AURORA_TEXTURE_WIDTH) % AURORA_TEXTURE_WIDTH;
  const row = Math.round(v * (AURORA_TEXTURE_HEIGHT - 1));
  return (row * AURORA_TEXTURE_WIDTH + column) * CHANNELS;
}

export function auroraTexture(points: readonly AuroraGridPoint[]): OverlayImage {
  const data = new Uint8Array(AURORA_TEXTURE_WIDTH * AURORA_TEXTURE_HEIGHT * CHANNELS);
  for (const { longitude, latitude, probabilityPercent } of points) {
    data.set(auroraColor(probabilityPercent), texelOffset(longitude, latitude));
  }
  return { data, width: AURORA_TEXTURE_WIDTH, height: AURORA_TEXTURE_HEIGHT };
}
