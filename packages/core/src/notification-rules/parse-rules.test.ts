import { describe, expect, test } from 'vitest';
import { isRuleKind, isRuleSeverity, type NotificationRule } from './notification-rule.ts';
import { parseRule, parseRules } from './parse-rules.ts';

const warning: NotificationRule = {
  id: 'r1',
  kind: 'warning_at_least',
  threshold: null,
  minSeverity: 'severe',
  locationId: 'l1',
  cooldownMinutes: 60,
  enabled: false,
};

describe('notification rule parsing', () => {
  test('returns the rules and the single rule of an API answer', () => {
    expect(parseRules({ rules: [warning] })).toEqual([warning]);
    expect(parseRule({ rule: warning })).toEqual(warning);
  });

  test.each([null, {}, { rules: 'none' }, { rules: [{ ...warning, kind: 'moon' }] }])(
    'refuses %j as a list of rules',
    (data) => {
      expect(() => parseRules(data)).toThrow('must be a list of rules');
    },
  );

  test.each([
    null,
    { rule: null },
    { rule: { ...warning, minSeverity: 'huge' } },
    { rule: { ...warning, cooldownMinutes: '60' } },
  ])('refuses %j as a rule', (data) => {
    expect(() => parseRule(data)).toThrow('must be a rule');
  });

  test('recognises only the known kinds and severities', () => {
    expect([isRuleKind('kp_at_least'), isRuleKind('moon'), isRuleKind(undefined)]).toEqual([true, false, false]);
    expect([isRuleSeverity('extreme'), isRuleSeverity('huge')]).toEqual([true, false]);
  });
});
