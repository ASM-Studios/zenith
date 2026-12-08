import {
  alertTypeOfAwarenessType,
  compareAlerts,
  parseAwarenessLevel,
  severityOfAwarenessLevel,
  type Alert,
} from '@zenith/core';
import type { MetAlert } from './alerts.schema.ts';

function alertOf(metAlert: MetAlert): Alert[] {
  const level = parseAwarenessLevel(metAlert.level);
  const severity = level && severityOfAwarenessLevel(level);
  if (!level || !severity) {
    return [];
  }
  return [
    {
      id: metAlert.id,
      type: alertTypeOfAwarenessType(metAlert.awarenessType),
      severity,
      title: `${metAlert.event}, ${level} level, ${metAlert.area}`,
      description: metAlert.description,
      startsAt: metAlert.startsAt,
      endsAt: metAlert.endsAt,
    },
  ];
}

function isCurrent(metAlert: MetAlert, instant: string): boolean {
  return metAlert.messageType !== 'Cancel' && (metAlert.endsAt === null || metAlert.endsAt > instant);
}

export function mapAlerts(metAlerts: MetAlert[], now: Date): Alert[] {
  const instant = now.toISOString();
  return metAlerts
    .filter((metAlert) => isCurrent(metAlert, instant))
    .flatMap(alertOf)
    .toSorted(compareAlerts);
}
