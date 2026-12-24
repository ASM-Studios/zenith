import type { SkyPoint } from './stereographic.ts';

export const SKY_MAP_VIEW = { size: 400, center: 200, radius: 180 } as const;

export const CARDINAL_LABEL_SCALE = 1.07;

const BRIGHTEST_MAGNITUDE = -1.5;
const FAINTEST_MAGNITUDE = 6;
const LARGEST_RADIUS = 4;
const SMALLEST_RADIUS = 0.6;

export function toSvgPoint(point: SkyPoint, scale = 1): SkyPoint {
  const reach = SKY_MAP_VIEW.radius * scale;
  return { x: SKY_MAP_VIEW.center + point.x * reach, y: SKY_MAP_VIEW.center + point.y * reach };
}

export function svgCoordinates(point: SkyPoint, scale = 1): { x: string; y: string } {
  const { x, y } = toSvgPoint(point, scale);
  return { x: x.toFixed(1), y: y.toFixed(1) };
}

export function starRadius(magnitude: number): number {
  const clamped = Math.min(FAINTEST_MAGNITUDE, Math.max(BRIGHTEST_MAGNITUDE, magnitude));
  const faintness = (clamped - BRIGHTEST_MAGNITUDE) / (FAINTEST_MAGNITUDE - BRIGHTEST_MAGNITUDE);
  return LARGEST_RADIUS - faintness * (LARGEST_RADIUS - SMALLEST_RADIUS);
}
