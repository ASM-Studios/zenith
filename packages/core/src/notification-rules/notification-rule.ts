import { ALERT_SEVERITIES, type AlertSeverity } from '../weather/alert.ts';

export const ruleKinds = ['kp_at_least', 'indicator_at_least', 'warning_at_least'] as const;
export type RuleKind = (typeof ruleKinds)[number];

export type NotificationRule = {
  id: string;
  kind: RuleKind;
  threshold: number | null;
  minSeverity: AlertSeverity | null;
  locationId: string | null;
  cooldownMinutes: number;
  enabled: boolean;
};

export type NotificationRuleInput =
  | { kind: 'kp_at_least'; threshold: number; cooldownMinutes: number; enabled: boolean }
  | { kind: 'indicator_at_least'; threshold: number; locationId: string; cooldownMinutes: number; enabled: boolean }
  | {
      kind: 'warning_at_least';
      minSeverity: AlertSeverity;
      locationId: string;
      cooldownMinutes: number;
      enabled: boolean;
    };

export function isRuleKind(value: unknown): value is RuleKind {
  return ruleKinds.some((kind) => kind === value);
}

export function isRuleSeverity(value: unknown): value is AlertSeverity {
  return ALERT_SEVERITIES.some((severity) => severity === value);
}
