import { isInBox, widenBox, type BoundingBox, type GeoPoint } from '@zenith/core';
import { z } from 'zod';
import { distanceToRingsKm, ringsBoundingBox, ringsContain, type Ring } from './rings.ts';

const PolygonsSchema = z.array(z.array(z.array(z.tuple([z.number(), z.number()])).min(3)).min(1)).min(1);

export const OutlinesSchema = z.record(z.string(), PolygonsSchema);

export type Polygons = z.output<typeof PolygonsSchema>;

interface OutlineLocatorOptions {
  boxMarginDegrees: number;
  shoreToleranceKm: number;
}

const DEFAULT_OPTIONS: OutlineLocatorOptions = { boxMarginDegrees: 0.05, shoreToleranceKm: 3 };

interface LocatedOutline<Value> {
  value: Value;
  rings: Ring[];
  box: BoundingBox;
}

export interface OutlineLocator<Value> {
  boxes: BoundingBox[];
  locate(point: GeoPoint): Value[];
}

function nearestWithin<Value>(candidates: LocatedOutline<Value>[], point: GeoPoint, toleranceKm: number): Value[] {
  const distances = candidates.map(({ value, rings }) => ({ value, km: distanceToRingsKm(rings, point) }));
  const nearest = distances.toSorted((left, right) => left.km - right.km)[0];
  return nearest && nearest.km <= toleranceKm ? [nearest.value] : [];
}

export function createOutlineLocator<Value>(
  outlines: [Value, Polygons][],
  options: OutlineLocatorOptions = DEFAULT_OPTIONS,
): OutlineLocator<Value> {
  const areas = outlines.map(([value, polygons]) => {
    const rings = polygons.flat();
    return { value, rings, box: widenBox(ringsBoundingBox(rings), options.boxMarginDegrees) };
  });
  return {
    boxes: areas.map(({ box }) => box),
    locate(point) {
      const candidates = areas.filter(({ box }) => isInBox(box, point));
      const containing = candidates.filter(({ rings }) => ringsContain(rings, point)).map(({ value }) => value);
      return containing.length > 0 ? containing : nearestWithin(candidates, point, options.shoreToleranceKm);
    },
  };
}
