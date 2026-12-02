import { SearchHourAngle } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import { toAstronomyBody, toObserver } from './astronomy-input.ts';
import { collectCrossings } from './crossings.ts';
import type { Body } from './types.ts';

export const culminations = (body: Body, position: GeoPoint, from: Date, to: Date): Date[] => {
  const observer = toObserver(position);
  const astronomyBody = toAstronomyBody(body);
  return collectCrossings((start) => SearchHourAngle(astronomyBody, observer, 0, start, 1).time, from, to);
};
