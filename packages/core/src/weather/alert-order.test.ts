import { describe, expect, it } from 'vitest';
import type { Alert } from './alert.ts';
import { compareAlerts } from './alert-order.ts';

function alert(id: string, startsAt: string, severity: Alert['severity']): Alert {
  return { id, type: 'wind', severity, title: id, description: null, startsAt, endsAt: null };
}

describe('compareAlerts', () => {
  it('puts the earliest alert first, then the most severe of those starting together', () => {
    const later = alert('later', '2026-12-09T12:00:00.000Z', 'extreme');
    const moderate = alert('moderate', '2026-12-09T06:00:00.000Z', 'moderate');
    const severe = alert('severe', '2026-12-09T06:00:00.000Z', 'severe');

    expect([later, moderate, severe].toSorted(compareAlerts).map(({ id }) => id)).toEqual([
      'severe',
      'moderate',
      'later',
    ]);
  });

  it('compares the instants, not their text, when offsets differ', () => {
    const paris = alert('paris', '2026-12-09T07:30:00+01:00', 'moderate');
    const utc = alert('utc', '2026-12-09T07:00:00Z', 'moderate');

    expect([utc, paris].toSorted(compareAlerts).map(({ id }) => id)).toEqual(['paris', 'utc']);
  });
});
