import { compareAlerts, isInBox, type Alert, type GeoPoint } from '@zenith/core';
import { ringsContain } from '../shared/rings.ts';
import type { Warning, WarningArea } from './warnings.map.ts';

function holds(area: WarningArea, point: GeoPoint): boolean {
  return isInBox(area.box, point) && area.rings.some((ring) => ringsContain([ring], point));
}

function alertOf(warning: Warning, area: WarningArea): Alert {
  return {
    id: warning.id,
    type: warning.type,
    severity: warning.severity,
    title: `${warning.event}, ${warning.level} level, ${area.name}`,
    description: warning.description,
    startsAt: warning.startsAt,
    endsAt: warning.endsAt,
  };
}

export function alertsAt(warnings: Warning[], point: GeoPoint, now: Date): Alert[] {
  const instant = now.toISOString();
  return warnings
    .filter(({ endsAt }) => endsAt === null || endsAt > instant)
    .flatMap((warning) => {
      const area = warning.areas.find((candidate) => holds(candidate, point));
      return area ? [alertOf(warning, area)] : [];
    })
    .toSorted(compareAlerts);
}
