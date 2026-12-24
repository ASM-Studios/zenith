import { type NotificationRule, type NotificationRuleInput, parseRule, parseRules } from '@zenith/core';
import { api } from './api.ts';
import { ApiError } from './api-error.ts';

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
