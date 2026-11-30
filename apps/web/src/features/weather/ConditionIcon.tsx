import type { WeatherCondition } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { CONDITION_ICONS } from './condition-icons.ts';

export function ConditionIcon({ condition, size = 20 }: { condition: WeatherCondition; size?: number }) {
  const { t } = useTranslation();
  const { icon: Icon, tone } = CONDITION_ICONS[condition];
  const label = t(`weather.conditions.${condition}`);

  return (
    <span className={`weather-icon weather-icon--${tone}`} role="img" aria-label={label} title={label}>
      <Icon size={size} aria-hidden="true" focusable="false" />
    </span>
  );
}
