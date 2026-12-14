import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type NotificationRule, type NotificationRuleInput, ruleKinds } from '../../api/notification-rules.ts';
import { useFavorites } from '../locations/useFavorites.ts';
import { RuleForm } from './RuleForm.tsx';
import { RuleItem } from './RuleItem.tsx';
import { draftOf, inputOf, newDraft, type RuleDraft } from './rule-draft.ts';
import { useNotificationRules } from './useNotificationRules.ts';

const errorKeys = {
  load: 'settings.rules.errors.loadFailed',
  limit: 'settings.rules.errors.limit',
  save: 'settings.rules.errors.failed',
} as const;

export function NotificationRulesSection() {
  const { t } = useTranslation();
  const { favorites } = useFavorites();
  const rules = useNotificationRules();
  const [editing, setEditing] = useState<{ id: string | null; draft: RuleDraft } | null>(null);
  const kinds = favorites.length > 0 ? [...ruleKinds] : ruleKinds.filter((kind) => kind === 'kp_at_least');

  async function submit(input: NotificationRuleInput) {
    if (editing && (await rules.save(editing.id, input))) {
      setEditing(null);
    }
  }

  function toggle(rule: NotificationRule) {
    const input = inputOf({ ...draftOf(rule), enabled: !rule.enabled });
    if (input) {
      void rules.save(rule.id, input);
    }
  }

  return (
    <section className="settings-section" aria-labelledby="settings-rules">
      <h2 className="settings-section__title" id="settings-rules">
        {t('settings.rules.title')}
      </h2>
      <p className="settings-section__text">{t('settings.rules.description')}</p>
      {rules.ready && rules.rules.length === 0 && <p className="settings-section__text">{t('settings.rules.empty')}</p>}
      <ul className="rule-list">
        {rules.rules.map((rule) => (
          <RuleItem
            key={rule.id}
            rule={rule}
            favorites={favorites}
            onToggle={toggle}
            onEdit={(target) => setEditing({ id: target.id, draft: draftOf(target) })}
            onRemove={(target) => void rules.remove(target.id)}
          />
        ))}
      </ul>
      {rules.error && (
        <p className="settings-section__text" role="alert">
          {t(errorKeys[rules.error])}
        </p>
      )}
      {editing ? (
        <RuleForm
          key={editing.id ?? 'new'}
          initial={editing.draft}
          kinds={kinds}
          favorites={favorites}
          busy={rules.busy}
          onSubmit={(input) => void submit(input)}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <div className="settings-actions">
          <button
            className="button button--secondary"
            type="button"
            onClick={() => setEditing({ id: null, draft: newDraft('kp_at_least') })}
          >
            {t('settings.rules.add')}
          </button>
        </div>
      )}
      {favorites.length === 0 && <p className="settings-section__text">{t('settings.rules.noLocations')}</p>}
    </section>
  );
}
