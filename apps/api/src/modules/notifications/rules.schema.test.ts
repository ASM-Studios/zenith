import { describe, expect, it } from 'vitest';
import { ruleBody } from './rules.schema.ts';

const locationId = '8f14e45f-ceea-467f-a0e6-1f8f0d4c5b6a';

describe('notification rule body', () => {
  it('accepts a Kp rule and applies the default cooldown', () => {
    const parsed = ruleBody.parse({ kind: 'kp_at_least', threshold: 5 });

    expect(parsed).toMatchObject({ cooldownMinutes: 180, enabled: true });
  });

  it.each([-1, 9.5, 10])('rejects a Kp threshold of %s', (threshold) => {
    expect(ruleBody.safeParse({ kind: 'kp_at_least', threshold }).success).toBe(false);
  });

  it('rejects an indicator rule above 100 percent', () => {
    expect(ruleBody.safeParse({ kind: 'indicator_at_least', threshold: 101, locationId }).success).toBe(false);
  });

  it('requires a location for the indicator and warning kinds', () => {
    expect(ruleBody.safeParse({ kind: 'indicator_at_least', threshold: 60 }).success).toBe(false);
    expect(ruleBody.safeParse({ kind: 'warning_at_least', minSeverity: 'severe' }).success).toBe(false);
  });

  it('rejects an unknown warning severity', () => {
    expect(ruleBody.safeParse({ kind: 'warning_at_least', minSeverity: 'orange', locationId }).success).toBe(false);
  });

  it('drops a location sent with a Kp rule', () => {
    const parsed = ruleBody.parse({ kind: 'kp_at_least', threshold: 5, locationId });

    expect(parsed).not.toHaveProperty('locationId');
  });

  it.each([4, 1441])('rejects a cooldown of %s minutes', (cooldownMinutes) => {
    expect(ruleBody.safeParse({ kind: 'kp_at_least', threshold: 5, cooldownMinutes }).success).toBe(false);
  });
});
