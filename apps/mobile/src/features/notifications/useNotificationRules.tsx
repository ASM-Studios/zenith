import type { NotificationRule, NotificationRuleInput } from '@zenith/core';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { api } from '../../api/api.ts';
import { createRulesApi } from './rules-api.ts';
import { rulesLoadFailure, rulesSaveFailure } from './rules-failure.ts';

const remote = createRulesApi(api);

export function useNotificationRules() {
  const [rules, setRules] = useState<NotificationRule[] | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    let current = true;
    remote.list().then(
      (loaded) => {
        if (current) {
          setRules(loaded);
          setFailure(null);
        }
      },
      () => {
        if (current) {
          setFailure(rulesLoadFailure);
        }
      },
    );
    return () => {
      current = false;
    };
  }, []);

  useFocusEffect(load);

  async function change(action: () => Promise<(rules: NotificationRule[]) => NotificationRule[]>): Promise<boolean> {
    setFailure(null);
    setBusy(true);
    try {
      const next = await action();
      setRules((current) => next(current ?? []));
      return true;
    } catch (error) {
      setFailure(rulesSaveFailure(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    rules,
    failure,
    busy,
    reload: () => {
      setFailure(null);
      load();
    },
    save: (id: string | null, input: NotificationRuleInput) =>
      change(async () => {
        const saved = await remote.save(id, input);
        return (current) =>
          id === null ? [...current, saved] : current.map((rule) => (rule.id === id ? saved : rule));
      }),
    remove: (id: string) =>
      change(async () => {
        await remote.remove(id);
        return (current) => current.filter((rule) => rule.id !== id);
      }),
  };
}
