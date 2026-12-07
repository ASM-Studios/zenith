import {
  HorizonFromVector,
  MakeTime,
  RotateVector,
  Rotation_EQJ_HOR,
  Spherical,
  VectorFromSphere,
} from 'astronomy-engine';
import type { EquatorialPosition, HorizontalPosition } from '../ephemeris/types.ts';
import { toObserver } from '../ephemeris/astronomy-input.ts';
import type { GeoPoint } from '../weather/geo-point.ts';

export const starsHorizontal = (
  stars: readonly EquatorialPosition[],
  position: GeoPoint,
  date: Date,
): HorizontalPosition[] => {
  const time = MakeTime(date);
  const rotation = Rotation_EQJ_HOR(time, toObserver(position));
  return stars.map((star) => {
    const equatorial = VectorFromSphere(new Spherical(star.decDeg, star.raDeg, 1), time);
    const sphere = HorizonFromVector(RotateVector(rotation, equatorial), 'normal');
    return { altitude: sphere.lat, azimuth: sphere.lon };
  });
};
