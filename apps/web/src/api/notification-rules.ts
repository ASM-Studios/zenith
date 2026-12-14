import { api } from './api.ts';
import { ApiError } from './api-error.ts';
import { isRecord } from './guards.ts';

export const ruleKinds = ['kp_at_least', 'indicator_at_least', 'warning_at_least'] as const;
export type RuleKind = (typeof ruleKinds)[number];

export const severities = ['minor', 'moderate', 'severe', 'extreme'] as const;
export type Severity = (typeof severities)[number];

export type NotificationRule = {
  id: string;
  kind: RuleKind;
  threshold: number | null;
  minSeverity: Severity | null;
  locationId: string | null;
  cooldownMinutes: number;
  enabled: boolean;
};

export type NotificationRuleInput =
  | { kind: 'kp_at_least'; threshold: number; cooldownMinutes: number; enabled: boolean }
  | { kind: 'indicator_at_least'; threshold: number; locationId: string; cooldownMinutes: number; enabled: boolean }
  | { kind: 'warning_at_least'; minSeverity: Severity; locationId: string; cooldownMinutes: number; enabled: boolean };

export function isRuleKind(value: unknown): value is RuleKind {
  return ruleKinds.some((kind) => kind === value);
}

export function isSeverity(value: unknown): value is Severity {
  return severities.some((severity) => severity === value);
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
    isNullable(value.minSeverity, isSeverity) &&
    isNullable(value.locationId, isString) &&
    isNumber(value.cooldownMinutes) &&
    typeof value.enabled === 'boolean'
  );
}

function parseRules(data: unknown): NotificationRule[] {
  const list = isRecord(data) ? data.rules : undefined;
  if (Array.isArray(list) && list.every(isRule)) {
    return list;
  }
  throw new TypeError('the notification rules must be a list of rules');
}

function parseRule(data: unknown): NotificationRule {
  const rule = isRecord(data) ? data.rule : undefined;
  if (isRule(rule)) {
    return rule;
  }
  throw new TypeError('the notification rule must be a rule');
}

const ignoreBody = () => undefined;

export function fetchRules(): Promise<NotificationRule[]> {
  return api.get('/api/me/notification-rules', parseRules);
}

export function createRule(input: NotificationRuleInput): Promise<NotificationRule> {
  return api.post('/api/me/notification-rules', input, parseRule);
}

export function updateRule(id: string, input: NotificationRuleInput): Promise<NotificationRule> {
  return api.put(`/api/me/notification-rules/${encodeURIComponent(id)}`, input, parseRule);
}

export function removeRule(id: string): Promise<void> {
  return api.delete(`/api/me/notification-rules/${encodeURIComponent(id)}`, ignoreBody);
}

export function ruleErrorCode(error: unknown): string | undefined {
  return error instanceof ApiError ? error.bodyField('error') : undefined;
}
