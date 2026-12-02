import { Body as AstronomyBody, Observer } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { Body } from './types.ts';

export const toObserver = (position: GeoPoint): Observer => new Observer(position.latitude, position.longitude, 0);

const ASTRONOMY_BODIES: Record<Body, AstronomyBody> = {
  sun: AstronomyBody.Sun,
  moon: AstronomyBody.Moon,
  mercury: AstronomyBody.Mercury,
  venus: AstronomyBody.Venus,
  mars: AstronomyBody.Mars,
  jupiter: AstronomyBody.Jupiter,
  saturn: AstronomyBody.Saturn,
  uranus: AstronomyBody.Uranus,
  neptune: AstronomyBody.Neptune,
};

export const toAstronomyBody = (body: Body): AstronomyBody => ASTRONOMY_BODIES[body];
