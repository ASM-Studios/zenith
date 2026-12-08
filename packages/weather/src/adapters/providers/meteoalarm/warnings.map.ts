import {
  alertTypeOfAwarenessType,
  parseAwarenessLevel,
  severityOfAwarenessLevel,
  type AlertSeverity,
  type AlertType,
  type AwarenessLevel,
  type BoundingBox,
} from '@zenith/core';
import { ringsBoundingBox, type Ring } from '../shared/rings.ts';
import type { FeedArea, FeedInfo, FeedWarning } from './feed.schema.ts';
import { zoneOfGeocode } from './geocodes.ts';
import { parseCapPolygon } from './polygon.parse.ts';

interface OutlinedArea {
  kind: 'outline';
  name: string;
  rings: Ring[];
  box: BoundingBox;
}

interface ZonedArea {
  kind: 'zones';
  name: string;
  zones: string[];
}

export type WarningArea = OutlinedArea | ZonedArea;

export interface Warning {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  level: AwarenessLevel;
  event: string;
  description: string | null;
  startsAt: string;
  endsAt: string | null;
  areas: WarningArea[];
}

function referencedIds(warnings: FeedWarning[]): Set<string> {
  const tokens = warnings.flatMap(({ references }) => references.split(/\s+/));
  return new Set(tokens.flatMap((token) => token.split(',').slice(1, 2)));
}

function englishInfo(warning: FeedWarning): FeedInfo | undefined {
  return warning.info.find(({ language }) => language.toLowerCase().startsWith('en')) ?? warning.info[0];
}

function parameter(info: FeedInfo, name: string): string {
  return info.parameter.find(({ valueName }) => valueName === name)?.value ?? '';
}

function areaOf({ areaDesc, polygon, geocode }: FeedArea): WarningArea | null {
  const rings = polygon.map(parseCapPolygon).filter((ring) => ring !== null);
  if (rings.length > 0) {
    return { kind: 'outline', name: areaDesc, rings, box: ringsBoundingBox(rings) };
  }
  const zones = geocode.map(({ valueName, value }) => zoneOfGeocode(valueName, value)).filter((zone) => zone !== null);
  return zones.length > 0 ? { kind: 'zones', name: areaDesc, zones } : null;
}

function areasOf(info: FeedInfo): WarningArea[] {
  return info.area.map(areaOf).filter((area) => area !== null);
}

function warningOf(warning: FeedWarning): Warning | null {
  const info = englishInfo(warning);
  if (!info) {
    return null;
  }
  const level = parseAwarenessLevel(parameter(info, 'awareness_level'));
  const severity = level && severityOfAwarenessLevel(level);
  const startsAt = info.onset ?? info.effective;
  const areas = areasOf(info);
  if (!level || !severity || !startsAt || areas.length === 0) {
    return null;
  }
  return {
    id: warning.identifier,
    type: alertTypeOfAwarenessType(parameter(info, 'awareness_type')),
    severity,
    level,
    event: info.event,
    description: info.description.trim() || null,
    startsAt,
    endsAt: info.expires ?? null,
    areas,
  };
}

export function currentWarnings(warnings: FeedWarning[]): Warning[] {
  const superseded = referencedIds(warnings);
  return warnings
    .filter(({ identifier, msgType }) => msgType !== 'Cancel' && !superseded.has(identifier))
    .map(warningOf)
    .filter((warning) => warning !== null);
}
