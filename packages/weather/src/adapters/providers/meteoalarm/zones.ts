import type { BoundingBox, GeoPoint } from '@zenith/core';
import { z } from 'zod';
import { createOutlineLocator, OutlinesSchema, type Polygons } from '../shared/outline-locator.ts';
import zonesFile from './emma-zones.json' with { type: 'json' };

export interface Zone {
  code: string;
  country: string;
}

const zonesByCountry = z.record(z.string(), OutlinesSchema).parse(zonesFile);

const zoneOutlines = Object.entries(zonesByCountry).flatMap(([country, zones]) =>
  Object.entries(zones).map(([code, polygons]): [Zone, Polygons] => [{ code, country }, polygons]),
);

const locator = createOutlineLocator(zoneOutlines);

export const ZONE_COUNTRIES: string[] = Object.keys(zonesByCountry);

export const ZONE_BOXES: BoundingBox[] = locator.boxes;

export function zonesAt(point: GeoPoint): Zone[] {
  return locator.locate(point);
}
