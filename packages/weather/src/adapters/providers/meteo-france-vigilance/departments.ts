import { isInBox, type BoundingBox, type Coverage, type GeoPoint } from '@zenith/core';
import { z } from 'zod';
import { distanceToRingsKm, ringsBoundingBox, ringsContain, type Ring } from '../shared/rings.ts';
import outlines from './department-outlines.json' with { type: 'json' };

const SHORE_TOLERANCE_KM = 3;
const BOX_MARGIN_DEGREES = 0.05;

interface Department {
  code: string;
  rings: Ring[];
  box: BoundingBox;
}

const OutlinesSchema = z.record(
  z.string(),
  z.array(z.array(z.array(z.tuple([z.number(), z.number()])).min(3)).min(1)).min(1),
);

function widened(box: BoundingBox): BoundingBox {
  return {
    south: box.south - BOX_MARGIN_DEGREES,
    west: box.west - BOX_MARGIN_DEGREES,
    north: box.north + BOX_MARGIN_DEGREES,
    east: box.east + BOX_MARGIN_DEGREES,
  };
}

const departments: Department[] = Object.entries(OutlinesSchema.parse(outlines)).map(([code, polygons]) => {
  const rings = polygons.flat();
  return { code, rings, box: widened(ringsBoundingBox(rings)) };
});

export const DEPARTMENT_COVERAGE: Coverage = { kind: 'regions', regions: departments.map(({ box }) => box) };

function nearestWithinShore(candidates: Department[], point: GeoPoint): Department | undefined {
  const distances = candidates.map((department) => ({ department, km: distanceToRingsKm(department.rings, point) }));
  const nearest = distances.toSorted((left, right) => left.km - right.km)[0];
  return nearest && nearest.km <= SHORE_TOLERANCE_KM ? nearest.department : undefined;
}

export function locateDepartment(point: GeoPoint): string | null {
  const candidates = departments.filter(({ box }) => isInBox(box, point));
  const department =
    candidates.find(({ rings }) => ringsContain(rings, point)) ?? nearestWithinShore(candidates, point);
  return department?.code ?? null;
}
