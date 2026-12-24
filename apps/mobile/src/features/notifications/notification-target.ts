import { isRuleKind, type RuleKind } from '@zenith/core';
import type { TabParamList } from '../../navigation/routes.ts';

type NotificationTarget = Extract<keyof TabParamList, 'Home' | 'Space'>;

const targets: Record<RuleKind, NotificationTarget> = {
  kp_at_least: 'Space',
  indicator_at_least: 'Space',
  warning_at_least: 'Home',
};

export function notificationTarget(data: unknown): NotificationTarget {
  const kind = typeof data === 'object' && data !== null && 'kind' in data ? data.kind : undefined;
  return isRuleKind(kind) ? targets[kind] : 'Space';
}
