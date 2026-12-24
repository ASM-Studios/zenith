import type { Alert } from '@zenith/core';
import { floorTime, HOUR_MS } from './wave.ts';

const DAY_MS = 24 * HOUR_MS;
const ALERT_HOURS = 36;

export function alertsAt(now: Date): Alert[] {
  const start = floorTime(now.getTime(), DAY_MS);
  const startsAt = new Date(start).toISOString();
  return [
    {
      id: `demo-wind-${startsAt.slice(0, 10)}`,
      type: 'wind',
      severity: 'moderate',
      title: 'Demo: wind, yellow level',
      description: 'Example alert of the offline mode. It describes no real danger.',
      startsAt,
      endsAt: new Date(start + ALERT_HOURS * HOUR_MS).toISOString(),
    },
  ];
}
