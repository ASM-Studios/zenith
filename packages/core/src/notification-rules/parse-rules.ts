import { isRuleKind, isRuleSeverity, type NotificationRule } from './notification-rule.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNullable<T>(value: unknown, isValue: (item: unknown) => item is T): value is T | null {
  return value === null || isValue(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isRule(value: unknown): value is NotificationRule {
  return (
    isRecord(value) &&
    isString(value.id) &&
    isRuleKind(value.kind) &&
    isNullable(value.threshold, isNumber) &&
    isNullable(value.minSeverity, isRuleSeverity) &&
    isNullable(value.locationId, isString) &&
    isNumber(value.cooldownMinutes) &&
    typeof value.enabled === 'boolean'
  );
}

export function parseRules(data: unknown): NotificationRule[] {
  const list = isRecord(data) ? data.rules : undefined;
  if (Array.isArray(list) && list.every(isRule)) {
    return list;
  }
  throw new TypeError('the notification rules must be a list of rules');
}

export function parseRule(data: unknown): NotificationRule {
  const rule = isRecord(data) ? data.rule : undefined;
  if (isRule(rule)) {
    return rule;
  }
  throw new TypeError('the notification rule must be a rule');
}
