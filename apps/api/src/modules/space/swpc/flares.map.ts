import { ProviderInvalidResponseError, SolarFlareSchema, type SolarFlare } from '@zenith/core';
import { SWPC_ID } from './identity.ts';
import { FlareRowSchema, type FlareRow } from './flares.schema.ts';

function mapFlare({ begin_time, max_time, end_time, max_class }: FlareRow): SolarFlare | null {
  const flare = SolarFlareSchema.safeParse({
    beginTime: begin_time,
    peakTime: max_time,
    endTime: end_time,
    classification: max_class,
  });
  return flare.success ? flare.data : null;
}

export function mapFlares(rows: readonly unknown[]): SolarFlare[] {
  const flares = rows.flatMap((row) => {
    const parsed = FlareRowSchema.safeParse(row);
    const flare = parsed.success ? mapFlare(parsed.data) : null;
    return flare ? [flare] : [];
  });
  if (rows.length > 0 && flares.length === 0) {
    throw new ProviderInvalidResponseError(SWPC_ID, 'no readable solar flare');
  }
  return flares.toSorted((a, b) => Date.parse(a.beginTime) - Date.parse(b.beginTime));
}
