import { SearchRiseSet } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import { toAstronomyBody, toObserver } from './astronomy-input.ts';
import { collectRisingAndSetting } from './crossings.ts';
import type { Body, RiseSet } from './types.ts';

export const riseSet = (body: Body, position: GeoPoint, from: Date, to: Date): RiseSet => {
  const observer = toObserver(position);
  const astronomyBody = toAstronomyBody(body);
  const { rising, setting } = collectRisingAndSetting(
    (direction, start, limitDays) => SearchRiseSet(astronomyBody, observer, direction, start, limitDays),
    from,
    to,
  );
  return { rises: rising, sets: setting };
};
