import type { LonLat, Ring } from '../shared/rings.ts';

const MIN_RING_POINTS = 3;
const CAP_POINT = /^([-+]?\d+(?:\.\d+)?),([-+]?\d+(?:\.\d+)?)$/;

function pointOf(pair: string): LonLat | null {
  const match = CAP_POINT.exec(pair);
  return match ? [Number(match[2]), Number(match[1])] : null;
}

export function parseCapPolygon(polygon: string): Ring | null {
  const points = polygon.trim().split(/\s+/).map(pointOf);
  if (points.length < MIN_RING_POINTS || points.some((point) => point === null)) {
    return null;
  }
  return points.filter((point) => point !== null);
}
