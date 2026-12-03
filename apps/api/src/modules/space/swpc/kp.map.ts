import { ProviderInvalidResponseError, type Kp } from '@zenith/core';
import type { KpRow } from './kp.schema.ts';
import { SWPC_ID } from './identity.ts';

export function mapKp(rows: readonly KpRow[], now: Date): Kp {
  const timed = rows
    .map(({ time_tag, kp, observed }) => ({ time: time_tag, kp, status: observed }))
    .toSorted((a, b) => Date.parse(a.time) - Date.parse(b.time));
  const current = timed.findLast((row) => row.status !== 'predicted' && Date.parse(row.time) <= now.getTime());
  if (!current) {
    throw new ProviderInvalidResponseError(SWPC_ID, 'no Kp reading up to now');
  }
  const forecast = timed.flatMap(({ time, kp, status }) =>
    status !== 'observed' && Date.parse(time) > Date.parse(current.time) ? [{ time, kp, status }] : [],
  );
  return { current: { time: current.time, kp: current.kp }, forecast };
}
