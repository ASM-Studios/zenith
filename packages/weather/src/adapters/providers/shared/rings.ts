import type { BoundingBox, GeoPoint } from '@zenith/core';

export type LonLat = readonly [longitude: number, latitude: number];
export type Ring = readonly LonLat[];

const KM_PER_DEGREE = (6371 * Math.PI) / 180;

function* edgesOf(ring: Ring): Generator<readonly [LonLat, LonLat]> {
  let previous = ring.at(-1);
  if (previous === undefined) {
    return;
  }
  for (const point of ring) {
    yield [previous, point];
    previous = point;
  }
}

function crossings(ring: Ring, { latitude, longitude }: GeoPoint): number {
  let count = 0;
  for (const [[x1, y1], [x2, y2]] of edgesOf(ring)) {
    if (y1 > latitude !== y2 > latitude && longitude < ((x2 - x1) * (latitude - y1)) / (y2 - y1) + x1) {
      count += 1;
    }
  }
  return count;
}

export function ringsContain(rings: readonly Ring[], point: GeoPoint): boolean {
  return rings.reduce((total, ring) => total + crossings(ring, point), 0) % 2 === 1;
}

function distanceToSegmentKm(origin: GeoPoint, [x1, y1]: LonLat, [x2, y2]: LonLat): number {
  const xScale = KM_PER_DEGREE * Math.cos((origin.latitude * Math.PI) / 180);
  const ax = (x1 - origin.longitude) * xScale;
  const ay = (y1 - origin.latitude) * KM_PER_DEGREE;
  const dx = (x2 - x1) * xScale;
  const dy = (y2 - y1) * KM_PER_DEGREE;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.min(1, Math.max(0, -(ax * dx + ay * dy) / lengthSquared));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

export function distanceToRingsKm(rings: readonly Ring[], point: GeoPoint): number {
  let nearest = Number.POSITIVE_INFINITY;
  for (const ring of rings) {
    for (const [start, end] of edgesOf(ring)) {
      nearest = Math.min(nearest, distanceToSegmentKm(point, start, end));
    }
  }
  return nearest;
}

export function ringsBoundingBox(rings: readonly Ring[]): BoundingBox {
  const points = rings.flat();
  const longitudes = points.map(([longitude]) => longitude);
  const latitudes = points.map(([, latitude]) => latitude);
  return {
    south: Math.min(...latitudes),
    west: Math.min(...longitudes),
    north: Math.max(...latitudes),
    east: Math.max(...longitudes),
  };
}
