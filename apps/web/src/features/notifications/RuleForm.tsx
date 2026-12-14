import { type ReactNode, type SubmitEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  isRuleKind,
  isSeverity,
  type NotificationRuleInput,
  type RuleKind,
  severities,
} from '../../api/notification-rules.ts';
import type { Favorite } from '../../api/locations.ts';
import { inputOf, newDraft, type RuleDraft } from './rule-draft.ts';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
    </label>
  );
}

type Props = {
  initial: RuleDraft;
  kinds: RuleKind[];
  favorites: Favorite[];
  busy: boolean;
  onSubmit: (input: NotificationRuleInput) => void;
  onCancel: () => void;
};

export function RuleForm({ initial, kinds, favorites, busy, onSubmit, onCancel }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(initial);
  const [invalid, setInvalid] = useState(false);

  function change(patch: Partial<RuleDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = inputOf(draft);
    setInvalid(input === null);
    if (input !== null) {
      onSubmit(input);
    }
  }

  return (
    <form className="rule-form" onSubmit={submit}>
      <Field label={t('settings.rules.form.kind')}>
        <select
          className="field__input"
          value={draft.kind}
          onChange={(event) => {
            const { value } = event.target;
            if (isRuleKind(value)) {
              setDraft(newDraft(value));
            }
          }}
        >
          {kinds.map((kind) => (
            <option key={kind} value={kind}>
              {t(`settings.rules.kinds.${kind}`)}
            </option>
          ))}
        </select>
      </Field>
      {draft.kind === 'warning_at_least' ? (
        <Field label={t('settings.rules.form.severity')}>
          <select
            className="field__input"
            value={draft.minSeverity}
            onChange={(event) => {
              const { value } = event.target;
              if (isSeverity(value)) {
                change({ minSeverity: value });
              }
            }}
          >
            {severities.map((severity) => (
              <option key={severity} value={severity}>
                {t(`settings.rules.severities.${severity}`)}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <Field label={t('settings.rules.form.threshold')}>
          <input
            className="field__input"
            inputMode="decimal"
            value={draft.threshold}
            onChange={(event) => change({ threshold: event.target.value })}
          />
        </Field>
      )}
      {draft.kind !== 'kp_at_least' && (
        <Field label={t('settings.rules.form.location')}>
          <select
            className="field__input"
            value={draft.locationId}
            onChange={(event) => change({ locationId: event.target.value })}
          >
            <option value="">{t('settings.rules.form.chooseLocation')}</option>
            {favorites.map((favorite) => (
              <option key={favorite.id} value={favorite.id}>
                {favorite.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label={t('settings.rules.form.cooldown')}>
        <input
          className="field__input"
          inputMode="numeric"
          value={draft.cooldownMinutes}
          onChange={(event) => change({ cooldownMinutes: event.target.value })}
        />
      </Field>
      <label className="rule-form__toggle">
        <input
          type="checkbox"
          checked={draft.enabled}
          onChange={(event) => change({ enabled: event.target.checked })}
        />
        {t('settings.rules.form.enabled')}
      </label>
      {invalid && (
        <p className="settings-section__text" role="alert">
          {t('settings.rules.form.invalid')}
        </p>
      )}
      <div className="settings-actions">
        <button className="button button--primary" type="submit" disabled={busy}>
          {t('settings.rules.form.save')}
        </button>
        <button className="button button--secondary" type="button" onClick={onCancel}>
          {t('settings.rules.form.cancel')}
        </button>
      </div>
    </form>
  );
}
