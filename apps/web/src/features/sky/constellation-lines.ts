import type { SkyMap, SkyMapLine } from '@zenith/core';

export function linesByConstellation(map: SkyMap): Map<string, SkyMapLine[]> {
  return Map.groupBy(map.lines, (line) => line.constellation);
}
