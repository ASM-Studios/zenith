import type { SpherePoint } from './geo-uv.ts';

export function pushPolylineSegments(positions: number[], points: readonly SpherePoint[]): void {
  let previous: SpherePoint | undefined;
  for (const point of points) {
    if (previous) positions.push(...previous, ...point);
    previous = point;
  }
}
