import { z } from 'zod';
import { LatitudeSchema, LongitudeSchema, type GeoPoint } from './geo-point.ts';

export const BoundingBoxSchema = z
  .object({
    south: LatitudeSchema,
    west: LongitudeSchema,
    north: LatitudeSchema,
    east: LongitudeSchema,
  })
  .refine((box) => box.south <= box.north, { message: 'south must not exceed north', path: ['south'] });

export const CoverageSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('global') }),
  z.object({ kind: z.literal('regions'), regions: z.array(BoundingBoxSchema).min(1) }),
]);

export type BoundingBox = z.infer<typeof BoundingBoxSchema>;
export type Coverage = z.infer<typeof CoverageSchema>;

function isWithinLongitude(box: BoundingBox, longitude: number): boolean {
  if (box.west <= box.east) {
    return longitude >= box.west && longitude <= box.east;
  }
  return longitude >= box.west || longitude <= box.east;
}

export function isInBox(box: BoundingBox, point: GeoPoint): boolean {
  return point.latitude >= box.south && point.latitude <= box.north && isWithinLongitude(box, point.longitude);
}

function wrappedLongitude(longitude: number): number {
  if (longitude < -180) {
    return longitude + 360;
  }
  return longitude > 180 ? longitude - 360 : longitude;
}

export function widenBox(box: BoundingBox, degrees: number): BoundingBox {
  return {
    south: Math.max(box.south - degrees, -90),
    west: wrappedLongitude(box.west - degrees),
    north: Math.min(box.north + degrees, 90),
    east: wrappedLongitude(box.east + degrees),
  };
}

export function isCovered(coverage: Coverage, point: GeoPoint): boolean {
  if (coverage.kind === 'global') {
    return true;
  }
  return coverage.regions.some((box) => isInBox(box, point));
}
