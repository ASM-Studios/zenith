import type { Alert } from './alert.ts';
import { compareSeverity } from './alert-severity.ts';

export function compareAlerts(left: Alert, right: Alert): number {
  return Date.parse(left.startsAt) - Date.parse(right.startsAt) || compareSeverity(right.severity, left.severity);
}
