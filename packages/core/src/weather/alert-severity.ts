import { ALERT_SEVERITIES, type AlertSeverity } from './alert.ts';

export const AWARENESS_LEVELS = ['green', 'yellow', 'orange', 'red'] as const;

export type AwarenessLevel = (typeof AWARENESS_LEVELS)[number];

const SEVERITY_OF_AWARENESS_LEVEL: Record<AwarenessLevel, AlertSeverity | null> = {
  green: null,
  yellow: 'moderate',
  orange: 'severe',
  red: 'extreme',
};

export function severityOfAwarenessLevel(level: AwarenessLevel): AlertSeverity | null {
  return SEVERITY_OF_AWARENESS_LEVEL[level];
}

export function compareSeverity(left: AlertSeverity, right: AlertSeverity): number {
  return ALERT_SEVERITIES.indexOf(left) - ALERT_SEVERITIES.indexOf(right);
}
