import type { NotificationRule, NotificationRuleInput } from '@zenith/core';
import { useEffect, useState } from 'react';
import { createRule, fetchRules, removeRule, ruleErrorCode, updateRule } from '../../api/notification-rules.ts';

export type RulesError = 'load' | 'limit' | 'save';

export type RulesState = {
  rules: NotificationRule[];
  ready: boolean;
  busy: boolean;
  error: RulesError | null;
  save: (id: string | null, input: NotificationRuleInput) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
};

export function useNotificationRules(): RulesState {
  const [rules, setRules] = useState<NotificationRule[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<RulesError | null>(null);

  useEffect(() => {
    let current = true;
    fetchRules()
      .then(
        (loaded) => {
          if (current) {
            setRules(loaded);
          }
        },
        () => {
          if (current) {
            setError('load');
          }
        },
      )
      .finally(() => {
        if (current) {
          setReady(true);
        }
      });
    return () => {
      current = false;
    };
  }, []);

  async function attempt(action: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try {
      await action();
      return true;
    } catch (failure) {
      setError(ruleErrorCode(failure) === 'rule_limit_reached' ? 'limit' : 'save');
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    rules,
    ready,
    busy,
    error,
    save: (id, input) =>
      attempt(async () => {
        if (id === null) {
          const created = await createRule(input);
          setRules((current) => [...current, created]);
          return;
        }
        const updated = await updateRule(id, input);
        setRules((current) => current.map((rule) => (rule.id === id ? updated : rule)));
      }),
    remove: (id) =>
      attempt(async () => {
        await removeRule(id);
        setRules((current) => current.filter((rule) => rule.id !== id));
      }),
  };
}
