import { describe, expect, test } from 'vitest';
import type { NotificationRule } from './notification-rule.ts';
import { draftOf, inputOf, newDraft } from './rule-draft.ts';
import type { RuleDraft } from './rule-draft.ts';

const kpDraft: RuleDraft = {
  kind: 'kp_at_least',
  threshold: '5',
  minSeverity: 'moderate',
  locationId: '',
  cooldownMinutes: '180',
  enabled: true,
};

const indicatorDraft: RuleDraft = {
  kind: 'indicator_at_least',
  threshold: '70',
  minSeverity: 'moderate',
  locationId: '',
  cooldownMinutes: '180',
  enabled: true,
};

const warningDraft: RuleDraft = {
  kind: 'warning_at_least',
  threshold: '',
  minSeverity: 'severe',
  locationId: 'l1',
  cooldownMinutes: '60',
  enabled: false,
};

describe('rule draft', () => {
  test('newDraft starts a Kp rule with the default threshold and cooldown', () => {
    expect(newDraft('kp_at_least')).toEqual(kpDraft);
  });

  test('newDraft starts an indicator rule with a threshold of 70', () => {
    expect(newDraft('indicator_at_least')).toEqual(indicatorDraft);
  });

  test('draftOf and inputOf round-trip a warning rule', () => {
    const rule: NotificationRule = {
      id: 'r2',
      kind: 'warning_at_least',
      threshold: null,
      minSeverity: 'severe',
      locationId: 'l1',
      cooldownMinutes: 60,
      enabled: false,
    };

    expect(draftOf(rule)).toEqual(warningDraft);
    expect(inputOf(draftOf(rule))).toEqual({
      kind: 'warning_at_least',
      minSeverity: 'severe',
      locationId: 'l1',
      cooldownMinutes: 60,
      enabled: false,
    });
  });

  test('inputOf builds a Kp rule without location', () => {
    expect(inputOf({ ...kpDraft, locationId: 'l1' })).toEqual({
      kind: 'kp_at_least',
      threshold: 5,
      cooldownMinutes: 180,
      enabled: true,
    });
  });

  test('inputOf reads the decimal comma of a French keyboard', () => {
    expect(inputOf({ ...kpDraft, threshold: '5,5' })).toMatchObject({ threshold: 5.5 });
  });

  test('inputOf rejects a Kp threshold above 9', () => {
    expect(inputOf({ ...kpDraft, threshold: '9.5' })).toBeNull();
  });

  test('inputOf rejects an empty or non-numeric threshold', () => {
    expect(inputOf({ ...kpDraft, threshold: '' })).toBeNull();
    expect(inputOf({ ...kpDraft, threshold: 'high' })).toBeNull();
  });

  test('inputOf rejects an indicator threshold above 100', () => {
    expect(inputOf({ ...indicatorDraft, threshold: '101' })).toBeNull();
  });

  test('inputOf rejects a cooldown under 5 minutes', () => {
    expect(inputOf({ ...kpDraft, cooldownMinutes: '4' })).toBeNull();
  });

  test('inputOf rejects a cooldown above 1440 minutes or a fractional one', () => {
    expect(inputOf({ ...kpDraft, cooldownMinutes: '1441' })).toBeNull();
    expect(inputOf({ ...kpDraft, cooldownMinutes: '30.5' })).toBeNull();
  });

  test('inputOf builds an indicator rule with its location', () => {
    expect(inputOf({ ...indicatorDraft, locationId: ' l1 ' })).toEqual({
      kind: 'indicator_at_least',
      threshold: 70,
      locationId: 'l1',
      cooldownMinutes: 180,
      enabled: true,
    });
  });

  test('inputOf requires a location for an indicator rule', () => {
    expect(inputOf({ ...indicatorDraft, locationId: '' })).toBeNull();
    expect(inputOf({ ...indicatorDraft, locationId: '   ' })).toBeNull();
  });

  test('inputOf requires a location for a warning rule', () => {
    expect(inputOf({ ...warningDraft, locationId: '' })).toBeNull();
  });
});
