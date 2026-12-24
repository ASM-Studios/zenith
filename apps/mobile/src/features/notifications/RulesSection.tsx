import {
  draftOf,
  inputOf,
  newDraft,
  type NotificationRule,
  type NotificationRuleInput,
  type RuleDraft,
} from '@zenith/core';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { TextButton } from '../../components/TextButton.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { useFavorites } from '../favorites/FavoritesProvider.tsx';
import { placeChoices } from './rule-choices.ts';
import { RuleForm } from './RuleForm.tsx';
import { RuleRow } from './RuleRow.tsx';
import { useNotificationRules } from './useNotificationRules.tsx';

type Editing = { id: string | null; draft: RuleDraft };

export function RulesSection() {
  const theme = useTheme();
  const places = placeChoices(useFavorites().favorites);
  const { rules, failure, busy, reload, save, remove } = useNotificationRules();
  const [editing, setEditing] = useState<Editing | null>(null);

  async function submit(id: string | null, input: NotificationRuleInput) {
    if (await save(id, input)) {
      setEditing(null);
    }
  }

  function toggle(rule: NotificationRule) {
    const input = inputOf({ ...draftOf(rule), enabled: !rule.enabled });
    if (input !== null) {
      void save(rule.id, input);
    }
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        Notification rules
      </Text>
      <Text style={{ color: theme.mutedText }}>Rules follow your account on web and mobile.</Text>
      {failure === null ? null : (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          {failure}
        </Text>
      )}
      {rules === null && failure === null ? <Text style={{ color: theme.mutedText }}>Loading your rules</Text> : null}
      {rules === null && failure !== null ? <TextButton label="Try again" onPress={reload} /> : null}
      {rules?.length === 0 && editing === null ? <Text style={{ color: theme.mutedText }}>No rule yet.</Text> : null}
      {editing === null
        ? rules?.map((rule) => (
            <RuleRow
              busy={busy}
              key={rule.id}
              onEdit={(target) => setEditing({ id: target.id, draft: draftOf(target) })}
              onRemove={(target) => void remove(target.id)}
              onToggle={toggle}
              places={places}
              rule={rule}
            />
          ))
        : null}
      {editing === null ? null : (
        <RuleForm
          busy={busy}
          initial={editing.draft}
          onCancel={() => setEditing(null)}
          onSubmit={(input) => void submit(editing.id, input)}
          places={places}
        />
      )}
      {rules !== null && editing === null ? (
        <PrimaryButton
          disabled={busy}
          label="Add a rule"
          onPress={() => setEditing({ id: null, draft: newDraft('kp_at_least') })}
        />
      ) : null}
      {places.length === 0 ? (
        <Text style={{ color: theme.mutedText }}>Add a favorite location to create rules for a place.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
});
