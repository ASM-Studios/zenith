import type { SkyMap } from './sky-map.ts';
import type { SkyPoint } from './stereographic.ts';

export function constellationLabelPoint(map: SkyMap, constellation: string): SkyPoint | null {
  const ends = map.lines.filter((line) => line.constellation === constellation).flatMap(({ from, to }) => [from, to]);
  if (ends.length === 0) return null;
  const sum = ends.reduce((total, point) => ({ x: total.x + point.x, y: total.y + point.y }), { x: 0, y: 0 });
  return { x: sum.x / ends.length, y: sum.y / ends.length };
}
