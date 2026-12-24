import type { NotificationRule } from '@zenith/core';
import { expect, test } from 'vitest';
import { ruleCooldown, ruleTitle } from './rule-text.ts';

const places = [{ value: 'l1', label: 'Abisko' }];
const kp: NotificationRule = {
  id: 'r1',
  kind: 'kp_at_least',
  threshold: 5,
  minSeverity: null,
  locationId: null,
  cooldownMinutes: 180,
  enabled: true,
};

test('the title names the condition, its level and its place', () => {
  expect(ruleTitle(kp, places)).toBe('Kp index at least 5');
  expect(ruleTitle({ ...kp, kind: 'indicator_at_least', threshold: 70, locationId: 'l1' }, places)).toBe(
    'Observation indicator at least 70, Abisko',
  );
  expect(
    ruleTitle({ ...kp, kind: 'warning_at_least', threshold: null, minSeverity: 'severe', locationId: 'l1' }, places),
  ).toBe('Weather warning at least severe, Abisko');
});

test('a place that is not loaded yet and a missing severity keep a readable title', () => {
  expect(ruleTitle({ ...kp, kind: 'warning_at_least', threshold: null, locationId: 'l2' }, places)).toBe(
    'Weather warning at least minor, a saved place',
  );
});

test('the cooldown is given in minutes', () => {
  expect(ruleCooldown(kp)).toBe('Every 180 min at most');
});
