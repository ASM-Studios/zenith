import type { Coverage, GeoPoint } from '@zenith/core';
import { createOutlineLocator, OutlinesSchema } from '../shared/outline-locator.ts';
import outlines from './department-outlines.json' with { type: 'json' };

const locator = createOutlineLocator(Object.entries(OutlinesSchema.parse(outlines)));

export const DEPARTMENT_COVERAGE: Coverage = { kind: 'regions', regions: locator.boxes };

export function locateDepartment(point: GeoPoint): string | null {
  return locator.locate(point)[0] ?? null;
}
