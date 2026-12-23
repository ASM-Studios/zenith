import { SKY_MAP_VIEW, toSvgPoint } from '@zenith/core';
import type { SkyMapLine, SkyPoint } from '@zenith/core';

const TOUCH_REACH = 22;

type Touch = { point: SkyPoint; mapWidth: number };

const distanceToSegment = (point: SkyPoint, from: SkyPoint, to: SkyPoint): number => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared === 0 ? 0 : ((point.x - from.x) * dx + (point.y - from.y) * dy) / lengthSquared;
  const clamped = Math.min(1, Math.max(0, along));
  return Math.hypot(point.x - from.x - clamped * dx, point.y - from.y - clamped * dy);
};

export const figureAt = (
  { point, mapWidth }: Touch,
  figures: ReadonlyMap<string, readonly SkyMapLine[]>,
  hidden: ReadonlySet<string>,
): string | null => {
  if (mapWidth <= 0) return null;
  const unitsPerPoint = SKY_MAP_VIEW.size / mapWidth;
  const touched = { x: point.x * unitsPerPoint, y: point.y * unitsPerPoint };
  let nearest: string | null = null;
  let reach = TOUCH_REACH * unitsPerPoint;
  for (const [constellation, lines] of figures) {
    if (hidden.has(constellation)) continue;
    for (const { from, to } of lines) {
      const distance = distanceToSegment(touched, toSvgPoint(from), toSvgPoint(to));
      if (distance <= reach) {
        nearest = constellation;
        reach = distance;
      }
    }
  }
  return nearest;
};
