import { bodyAltitude, type Body, type GeoPoint } from '@zenith/core';

const STEP_MS = 10 * 60_000;

export type CurvePoint = { time: number; altitude: number };

export function altitudeCurve(body: Body, position: GeoPoint, from: Date, to: Date): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let time = from.getTime(); time < to.getTime(); time += STEP_MS) {
    points.push({ time, altitude: bodyAltitude(body, position, new Date(time)) });
  }
  points.push({ time: to.getTime(), altitude: bodyAltitude(body, position, to) });
  return points;
}
