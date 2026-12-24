import type { NotificationRule } from '@zenith/core';
import type { Choice } from '../../components/ChoiceGroup.tsx';
import { kindLabels, severityLabels } from './rule-choices.ts';

function levelOf({ kind, minSeverity, threshold }: NotificationRule): string {
  return kind === 'warning_at_least' ? severityLabels[minSeverity ?? 'minor'].toLowerCase() : String(threshold);
}

function placeOf({ locationId }: NotificationRule, places: Choice<string>[]): string {
  if (locationId === null) {
    return '';
  }
  return `, ${places.find((place) => place.value === locationId)?.label ?? 'a saved place'}`;
}

export function ruleTitle(rule: NotificationRule, places: Choice<string>[]): string {
  return `${kindLabels[rule.kind]} ${levelOf(rule)}${placeOf(rule, places)}`;
}

export function ruleCooldown({ cooldownMinutes }: NotificationRule): string {
  return `Every ${cooldownMinutes} min at most`;
}
