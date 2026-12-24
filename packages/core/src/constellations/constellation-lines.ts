import type { SkyMap, SkyMapLine } from './sky-map.ts';

export function linesByConstellation(map: SkyMap): Map<string, SkyMapLine[]> {
  const groups = new Map<string, SkyMapLine[]>();
  for (const line of map.lines) {
    const group = groups.get(line.constellation);
    if (group === undefined) {
      groups.set(line.constellation, [line]);
    } else {
      group.push(line);
    }
  }
  return groups;
}
