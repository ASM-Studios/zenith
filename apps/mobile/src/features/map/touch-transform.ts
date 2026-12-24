import { moveCamera, zoomCamera, type MapCamera, type MapSize, type ScreenPoint } from './map-camera.ts';

export interface MapTouch extends ScreenPoint {
  readonly id: string;
}

export interface MapTransform extends ScreenPoint {
  readonly scale: number;
}

export const AT_REST: MapTransform = { x: 0, y: 0, scale: 1 };

const average = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

function grip(touches: readonly MapTouch[]) {
  const x = average(touches.map((touch) => touch.x));
  const y = average(touches.map((touch) => touch.y));
  return { x, y, spread: average(touches.map((touch) => Math.hypot(touch.x - x, touch.y - y))) };
}

function sameFingers(first: readonly MapTouch[], second: readonly MapTouch[]): boolean {
  return first.length === second.length && first.every(({ id }, index) => id === second[index]?.id);
}

export function followTouches(
  transform: MapTransform,
  previous: readonly MapTouch[],
  current: readonly MapTouch[],
): MapTransform {
  if (current.length === 0 || !sameFingers(previous, current)) return transform;
  const from = grip(previous);
  const to = grip(current);
  const factor = from.spread > 0 && to.spread > 0 ? to.spread / from.spread : 1;
  return {
    x: to.x + factor * (transform.x - from.x),
    y: to.y + factor * (transform.y - from.y),
    scale: transform.scale * factor,
  };
}

export function settleCamera(camera: MapCamera, { x, y, scale }: MapTransform, view: MapSize): MapCamera {
  const middle = { x: view.width / 2, y: view.height / 2 };
  const moved = moveCamera(camera, (middle.x - x) / scale - middle.x, (middle.y - y) / scale - middle.y);
  return zoomCamera(moved, Math.round(Math.log2(scale)));
}
