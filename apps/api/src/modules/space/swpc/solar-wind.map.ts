import { ProviderInvalidResponseError, type SolarWind } from '@zenith/core';
import { SWPC_ID } from './identity.ts';
import type { MagRow, WindRow } from './solar-wind.schema.ts';

const MAX_MAG_LAG_MS = 10 * 60 * 1000;

function newestActive(rows: readonly WindRow[]): { row: WindRow; time: number } | undefined {
  let newest: { row: WindRow; time: number } | undefined;
  for (const row of rows) {
    const time = Date.parse(row.time_tag);
    if (row.active && (!newest || time > newest.time)) {
      newest = { row, time };
    }
  }
  return newest;
}

function nearestBz(mag: readonly MagRow[], windTime: number): number | null {
  let bz: number | null = null;
  let nearest = MAX_MAG_LAG_MS;
  for (const row of mag) {
    const gap = Math.abs(Date.parse(row.time_tag) - windTime);
    if (row.active && gap <= nearest) {
      nearest = gap;
      bz = row.bz_gsm ?? null;
    }
  }
  return bz;
}

export function mapSolarWind(wind: readonly WindRow[], mag: readonly MagRow[]): SolarWind {
  const latest = newestActive(wind);
  if (!latest) {
    throw new ProviderInvalidResponseError(SWPC_ID, 'no active solar wind reading');
  }
  return {
    time: latest.row.time_tag,
    speedKmPerSecond: latest.row.proton_speed ?? null,
    densityPerCubicCentimeter: latest.row.proton_density ?? null,
    bzNanotesla: nearestBz(mag, latest.time),
  };
}
