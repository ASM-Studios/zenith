import { auroraMercatorImage, type AuroraGridPoint } from '@zenith/core';

export function auroraImageUrl(points: readonly AuroraGridPoint[]): string | null {
  const { data, width, height } = auroraMercatorImage(points);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.putImageData(new ImageData(data, width, height), 0, 0);
  return canvas.toDataURL('image/png');
}
