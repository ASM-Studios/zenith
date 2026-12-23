import type { Alert } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { firingAlert, indicatorRuleFires, kpRuleFires } from './rules.evaluate.ts';

const now = new Date('2026-01-15T12:00:00Z');
const alertOf = (severity: Alert['severity'], startsAt: string, endsAt: string | null): Alert => ({
  id: severity,
  type: 'wind',
  severity,
  title: severity,
  description: null,
  startsAt,
  endsAt,
});
const started = '2026-01-15T06:00:00Z';

const fires = (startsAt: string, endsAt: string) =>
  firingAlert({ minSeverity: 'minor' }, [alertOf('minor', startsAt, endsAt)], now) !== undefined;

describe('kpRuleFires', () => {
  it('fires when the Kp reaches the threshold', () => {
    expect(kpRuleFires({ threshold: 5 }, { kp: 5 })).toBe(true);
  });

  it('fires when the Kp is above the threshold', () => {
    expect(kpRuleFires({ threshold: 5 }, { kp: 6.33 })).toBe(true);
  });

  it('stays silent when the Kp is below the threshold', () => {
    expect(kpRuleFires({ threshold: 5 }, { kp: 4.67 })).toBe(false);
  });

  it('stays silent when the rule has no threshold', () => {
    expect(kpRuleFires({ threshold: null }, { kp: 9 })).toBe(false);
  });
});

describe('indicatorRuleFires', () => {
  it('fires from the threshold upwards', () => {
    expect(indicatorRuleFires({ threshold: 40 }, 40)).toBe(true);
    expect(indicatorRuleFires({ threshold: 40 }, 39.9)).toBe(false);
  });

  it('stays silent when the rule has no threshold', () => {
    expect(indicatorRuleFires({ threshold: null }, 100)).toBe(false);
  });
});

describe('firingAlert', () => {
  it('fires from the minimum severity upwards', () => {
    const severe = alertOf('severe', started, null);

    expect(firingAlert({ minSeverity: 'moderate' }, [severe], now)).toBe(severe);
    expect(firingAlert({ minSeverity: 'severe' }, [severe], now)).toBe(severe);
    expect(firingAlert({ minSeverity: 'extreme' }, [severe], now)).toBeUndefined();
  });

  it('picks the most severe alert in force', () => {
    const alerts = [
      alertOf('minor', started, null),
      alertOf('extreme', started, null),
      alertOf('severe', started, null),
    ];

    expect(firingAlert({ minSeverity: 'minor' }, alerts, now)?.severity).toBe('extreme');
  });

  it('counts an alert from its start until just before its end, whatever the offset', () => {
    expect(fires('2026-01-15T13:00:00+01:00', '2026-01-15T13:00:00Z')).toBe(true);
    expect(fires('2026-01-15T12:00:01Z', '2026-01-15T13:00:00Z')).toBe(false);
    expect(fires(started, '2026-01-15T13:00:00+01:00')).toBe(false);
  });

  it('stays silent without an alert or a minimum severity', () => {
    expect(firingAlert({ minSeverity: 'minor' }, [], now)).toBeUndefined();
    expect(firingAlert({ minSeverity: null }, [alertOf('extreme', started, null)], now)).toBeUndefined();
  });
});
