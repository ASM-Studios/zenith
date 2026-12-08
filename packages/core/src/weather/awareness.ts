import type { AlertType } from './alert.ts';
import { AWARENESS_LEVELS, type AwarenessLevel } from './alert-severity.ts';

const ALERT_TYPE_OF_AWARENESS_CODE: ReadonlyMap<string, AlertType> = new Map([
  ['1', 'wind'],
  ['2', 'snow-ice'],
  ['3', 'thunderstorm'],
  ['4', 'fog'],
  ['5', 'heat'],
  ['6', 'cold'],
  ['7', 'coastal'],
  ['8', 'forest-fire'],
  ['9', 'avalanche'],
  ['10', 'rain'],
  ['12', 'flood'],
  ['13', 'flood'],
]);

const AWARENESS_CODE = /^\s*(\d+)\s*;/;

export function parseAwarenessLevel(value: string): AwarenessLevel | null {
  const colour = value.split(';')[1]?.trim().toLowerCase();
  return AWARENESS_LEVELS.find((level) => level === colour) ?? null;
}

export function alertTypeOfAwarenessType(value: string): AlertType {
  const code = AWARENESS_CODE.exec(value)?.[1];
  return (code && ALERT_TYPE_OF_AWARENESS_CODE.get(code)) || 'other';
}
