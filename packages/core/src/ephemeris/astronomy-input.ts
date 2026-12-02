import { Body as AstronomyBody, Observer } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { Body } from './types.ts';

export const toObserver = (position: GeoPoint): Observer => new Observer(position.latitude, position.longitude, 0);

export const toAstronomyBody = (body: Body): AstronomyBody => (body === 'sun' ? AstronomyBody.Sun : AstronomyBody.Moon);
