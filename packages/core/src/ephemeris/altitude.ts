import { Equator, Horizon } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import { toAstronomyBody, toObserver } from './astronomy-input.ts';
import type { Body } from './types.ts';

export const bodyAltitude = (body: Body, position: GeoPoint, date: Date): number => {
  const observer = toObserver(position);
  const equator = Equator(toAstronomyBody(body), date, observer, true, true);
  return Horizon(date, observer, equator.ra, equator.dec, 'normal').altitude;
};
