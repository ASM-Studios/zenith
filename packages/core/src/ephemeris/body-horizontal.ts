import { Equator, Horizon } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import { toAstronomyBody, toObserver } from './astronomy-input.ts';
import type { Body, HorizontalPosition } from './types.ts';

export const bodyHorizontal = (body: Body, position: GeoPoint, date: Date): HorizontalPosition => {
  const observer = toObserver(position);
  const equator = Equator(toAstronomyBody(body), date, observer, true, true);
  const horizon = Horizon(date, observer, equator.ra, equator.dec, 'normal');
  return { altitude: horizon.altitude, azimuth: horizon.azimuth };
};
