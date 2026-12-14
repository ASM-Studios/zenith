import { useTranslation } from 'react-i18next';
import type { Favorite } from '../../api/locations.ts';
import type { NotificationRule } from '../../api/notification-rules.ts';

type Props = {
  rule: NotificationRule;
  favorites: Favorite[];
  onToggle: (rule: NotificationRule) => void;
  onEdit: (rule: NotificationRule) => void;
  onRemove: (rule: NotificationRule) => void;
};

export function RuleItem({ rule, favorites, onToggle, onEdit, onRemove }: Props) {
  const { t } = useTranslation();
  const place = favorites.find((favorite) => favorite.id === rule.locationId)?.name ?? '';
  const detail =
    rule.kind === 'warning_at_least'
      ? t(`settings.rules.severities.${rule.minSeverity ?? 'minor'}`)
      : String(rule.threshold);
  const label = t(`settings.rules.kinds.${rule.kind}`);

  return (
    <li className="rule-item">
      <div>
        <div className="rule-item__name">{label}</div>
        <div className="rule-item__detail">
          {t('settings.rules.summary', { detail, place, cooldown: rule.cooldownMinutes })}
        </div>
      </div>
      <div className="settings-actions">
        <input
          type="checkbox"
          checked={rule.enabled}
          aria-label={t('settings.rules.toggle', { name: label })}
          onChange={() => onToggle(rule)}
        />
        <button className="button button--secondary" type="button" onClick={() => onEdit(rule)}>
          {t('settings.rules.edit')}
        </button>
        <button
          className="button button--danger"
          type="button"
          aria-label={t('settings.rules.removeNamed', { name: label })}
          onClick={() => onRemove(rule)}
        >
          {t('settings.rules.remove')}
        </button>
      </div>
    </li>
  );
}
