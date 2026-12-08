import { decodeLightPollutionGrid, type LightPollutionGrid } from '@zenith/core';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const GRID_FILE = new URL('../../../../../data/light-pollution/alr.bin.gz', import.meta.url);

export function readLightPollutionGrid(file: URL = GRID_FILE): LightPollutionGrid {
  return decodeLightPollutionGrid(gunzipSync(readFileSync(file)));
}
