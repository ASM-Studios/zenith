export interface KpRuleView {
  threshold: number | null;
}

export interface Readings {
  kp: number;
}

export function kpRuleFires(rule: KpRuleView, readings: Readings) {
  return rule.threshold !== null && readings.kp >= rule.threshold;
}
