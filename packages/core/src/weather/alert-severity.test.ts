import { describe, expect, it } from 'vitest';
import { ALERT_SEVERITIES, type AlertSeverity } from './alert.ts';
import { AWARENESS_LEVELS, compareSeverity, severityOfAwarenessLevel } from './alert-severity.ts';

describe('severityOfAwarenessLevel', () => {
  it('maps yellow, orange and red to moderate, severe and extreme', () => {
    expect(AWARENESS_LEVELS.map(severityOfAwarenessLevel)).toEqual([null, 'moderate', 'severe', 'extreme']);
  });

  it('gives no severity for green, which is not an alert', () => {
    expect(severityOfAwarenessLevel('green')).toBeNull();
  });
});

describe('compareSeverity', () => {
  it('orders severities from minor to extreme', () => {
    const shuffled: AlertSeverity[] = ['extreme', 'minor', 'severe', 'moderate'];
    expect(shuffled.toSorted(compareSeverity)).toEqual([...ALERT_SEVERITIES]);
  });

  it('treats equal severities as equal', () => {
    expect(compareSeverity('severe', 'severe')).toBe(0);
  });
});
