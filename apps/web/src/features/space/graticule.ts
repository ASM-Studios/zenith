import { lonLatToPoint } from './geo-uv.ts';
import { pushPolylineSegments } from './polyline-segments.ts';

const STEP_DEGREES = 30;
const SAMPLE_DEGREES = 2;

function steps(start: number, step: number, count: number): number[] {
  return Array.from({ length: count }, (_, index) => start + index * step);
}

const parallels = steps(-90 + STEP_DEGREES, STEP_DEGREES, 180 / STEP_DEGREES - 1);
const meridians = steps(-180, STEP_DEGREES, 360 / STEP_DEGREES);
const longitudeSamples = steps(-180, SAMPLE_DEGREES, 360 / SAMPLE_DEGREES + 1);
const latitudeSamples = steps(-90, SAMPLE_DEGREES, 180 / SAMPLE_DEGREES + 1);

export function graticuleSegments(radius: number): Float32Array {
  const positions: number[] = [];
  for (const latitude of parallels) {
    pushPolylineSegments(
      positions,
      longitudeSamples.map((longitude) => lonLatToPoint(longitude, latitude, radius)),
    );
  }
  for (const longitude of meridians) {
    pushPolylineSegments(
      positions,
      latitudeSamples.map((latitude) => lonLatToPoint(longitude, latitude, radius)),
    );
  }
  return new Float32Array(positions);
}
