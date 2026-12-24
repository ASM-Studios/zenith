import type { AuroraGridPoint } from './aurora-grid.ts';

export interface AuroraPeaks {
  north: AuroraGridPoint | null;
  south: AuroraGridPoint | null;
}

const stronger = (current: AuroraGridPoint | null, candidate: AuroraGridPoint): AuroraGridPoint =>
  current !== null && current.probabilityPercent >= candidate.probabilityPercent ? current : candidate;

export function auroraPeaks(points: readonly AuroraGridPoint[]): AuroraPeaks {
  let north: AuroraGridPoint | null = null;
  let south: AuroraGridPoint | null = null;
  for (const point of points) {
    if (point.latitude > 0) north = stronger(north, point);
    else if (point.latitude < 0) south = stronger(south, point);
  }
  return { north, south };
}
