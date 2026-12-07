import type { GeoPoint } from '../weather/geo-point.ts';
import { bodyHorizontal } from './body-horizontal.ts';
import type { Body } from './types.ts';

export const bodyAltitude = (body: Body, position: GeoPoint, date: Date): number =>
  bodyHorizontal(body, position, date).altitude;
