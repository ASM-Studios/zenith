import { compareSeverity, type Alert, type AlertSeverity } from '@zenith/core';

export interface ThresholdRuleView {
  threshold: number | null;
}

export interface WarningRuleView {
  minSeverity: AlertSeverity | null;
}

export interface Readings {
  kp: number;
}

export function kpRuleFires(rule: ThresholdRuleView, readings: Readings) {
  return rule.threshold !== null && readings.kp >= rule.threshold;
}

export function indicatorRuleFires(rule: ThresholdRuleView, auroraScore: number) {
  return rule.threshold !== null && auroraScore >= rule.threshold;
}

const isInForce = ({ startsAt, endsAt }: Alert, now: Date) =>
  Date.parse(startsAt) <= now.getTime() && (endsAt === null || now.getTime() < Date.parse(endsAt));

export function firingAlert({ minSeverity }: WarningRuleView, alerts: readonly Alert[], now: Date): Alert | undefined {
  if (minSeverity === null) {
    return undefined;
  }
  return alerts
    .filter((alert) => isInForce(alert, now) && compareSeverity(alert.severity, minSeverity) >= 0)
    .toSorted((left, right) => compareSeverity(right.severity, left.severity))[0];
}
