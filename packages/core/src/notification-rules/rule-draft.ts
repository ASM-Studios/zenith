import type { AlertSeverity } from '../weather/alert.ts';
import type { NotificationRule, NotificationRuleInput, RuleKind } from './notification-rule.ts';

export type RuleDraft = {
  kind: RuleKind;
  threshold: string;
  minSeverity: AlertSeverity;
  locationId: string;
  cooldownMinutes: string;
  enabled: boolean;
};

const defaultThresholds: Record<RuleKind, string> = {
  kp_at_least: '5',
  indicator_at_least: '70',
  warning_at_least: '',
};

export function newDraft(kind: RuleKind): RuleDraft {
  return {
    kind,
    threshold: defaultThresholds[kind],
    minSeverity: 'moderate',
    locationId: '',
    cooldownMinutes: '180',
    enabled: true,
  };
}

export function draftOf(rule: NotificationRule): RuleDraft {
  return {
    kind: rule.kind,
    threshold: rule.threshold === null ? defaultThresholds[rule.kind] : String(rule.threshold),
    minSeverity: rule.minSeverity ?? 'moderate',
    locationId: rule.locationId ?? '',
    cooldownMinutes: String(rule.cooldownMinutes),
    enabled: rule.enabled,
  };
}

function parseNumber(text: string): number | undefined {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') {
    return undefined;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : undefined;
}

function parseThreshold(text: string, max: number): number | undefined {
  const value = parseNumber(text);
  return value !== undefined && value >= 0 && value <= max ? value : undefined;
}

function parseCooldown(text: string): number | undefined {
  const value = parseNumber(text);
  return value !== undefined && Number.isInteger(value) && value >= 5 && value <= 1440 ? value : undefined;
}

function parseLocationId(text: string): string | undefined {
  const trimmed = text.trim();
  return trimmed === '' ? undefined : trimmed;
}

export function inputOf(draft: RuleDraft): NotificationRuleInput | null {
  const cooldownMinutes = parseCooldown(draft.cooldownMinutes);
  if (cooldownMinutes === undefined) {
    return null;
  }
  const { enabled } = draft;
  switch (draft.kind) {
    case 'kp_at_least': {
      const threshold = parseThreshold(draft.threshold, 9);
      return threshold === undefined ? null : { kind: 'kp_at_least', threshold, cooldownMinutes, enabled };
    }
    case 'indicator_at_least': {
      const threshold = parseThreshold(draft.threshold, 100);
      const locationId = parseLocationId(draft.locationId);
      return threshold === undefined || locationId === undefined
        ? null
        : { kind: 'indicator_at_least', threshold, locationId, cooldownMinutes, enabled };
    }
    default: {
      const locationId = parseLocationId(draft.locationId);
      return locationId === undefined
        ? null
        : { kind: 'warning_at_least', minSeverity: draft.minSeverity, locationId, cooldownMinutes, enabled };
    }
  }
}
