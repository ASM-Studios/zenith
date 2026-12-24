import { ALERT_SEVERITIES, ruleKinds, type AlertSeverity, type RuleKind } from '@zenith/core';
import type { Choice } from '../../components/ChoiceGroup.tsx';
import type { Favorite } from '../favorites/favorites.ts';

export const kindLabels: Record<RuleKind, string> = {
  kp_at_least: 'Kp index at least',
  indicator_at_least: 'Observation indicator at least',
  warning_at_least: 'Weather warning at least',
};

export const severityLabels: Record<AlertSeverity, string> = {
  minor: 'Minor',
  moderate: 'Moderate',
  severe: 'Severe',
  extreme: 'Extreme',
};

export const severityChoices: Choice<AlertSeverity>[] = ALERT_SEVERITIES.map((value) => ({
  value,
  label: severityLabels[value],
}));

export function placeChoices(favorites: Favorite[]): Choice<string>[] {
  return favorites.flatMap(({ id, name }) => (id === undefined ? [] : [{ value: id, label: name }]));
}

export function kindChoices(hasPlaces: boolean, current: RuleKind): Choice<RuleKind>[] {
  return ruleKinds
    .filter((kind) => hasPlaces || kind === 'kp_at_least' || kind === current)
    .map((value) => ({ value, label: kindLabels[value] }));
}
