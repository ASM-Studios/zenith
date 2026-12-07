import { fileLines } from '../../lib/file-lines.ts';
import { parseAdmin1Line } from './cities.admin1.ts';

export async function loadRegions(file: string) {
  const lines = fileLines(file);
  const regions = new Map<string, string>();
  for await (const line of lines) {
    const region = parseAdmin1Line(line);
    if (region) regions.set(region.key, region.name);
  }
  return regions;
}
