import { inputOf, newDraft, type NotificationRuleInput, type RuleDraft } from '@zenith/core';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceGroup, type Choice } from '../../components/ChoiceGroup.tsx';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { SwitchRow } from '../../components/SwitchRow.tsx';
import { TextButton } from '../../components/TextButton.tsx';
import { TextField } from '../../components/TextField.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { kindChoices, severityChoices } from './rule-choices.ts';

const invalidRule =
  'Check the values: Kp from 0 to 9, indicator from 0 to 100, 5 to 1440 minutes, and a place when needed.';

type RuleFormProps = {
  initial: RuleDraft;
  places: Choice<string>[];
  busy: boolean;
  onSubmit: (input: NotificationRuleInput) => void;
  onCancel: () => void;
};

export function RuleForm({ initial, places, busy, onSubmit, onCancel }: RuleFormProps) {
  const theme = useTheme();
  const [draft, setDraft] = useState(initial);
  const [invalid, setInvalid] = useState(false);

  function change(patch: Partial<RuleDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function submit() {
    const input = inputOf(draft);
    setInvalid(input === null);
    if (input !== null) {
      onSubmit(input);
    }
  }

  return (
    <View style={styles.form}>
      <ChoiceGroup
        choices={kindChoices(places.length > 0, initial.kind)}
        label="Condition"
        onChange={(kind) => setDraft(newDraft(kind))}
        value={draft.kind}
      />
      {draft.kind === 'warning_at_least' ? (
        <ChoiceGroup
          choices={severityChoices}
          label="Minimum severity"
          onChange={(minSeverity) => change({ minSeverity })}
          value={draft.minSeverity}
        />
      ) : (
        <TextField
          keyboardType="decimal-pad"
          label={draft.kind === 'kp_at_least' ? 'Threshold, 0 to 9' : 'Threshold, 0 to 100'}
          onChangeText={(threshold) => change({ threshold })}
          value={draft.threshold}
        />
      )}
      {draft.kind === 'kp_at_least' ? null : (
        <ChoiceGroup
          choices={places}
          label="Place"
          onChange={(locationId) => change({ locationId })}
          value={draft.locationId}
        />
      )}
      <TextField
        keyboardType="number-pad"
        label="Minutes between two notifications"
        onChangeText={(cooldownMinutes) => change({ cooldownMinutes })}
        value={draft.cooldownMinutes}
      />
      <SwitchRow label="Enabled" onChange={(enabled) => change({ enabled })} value={draft.enabled} />
      {invalid ? (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          {invalidRule}
        </Text>
      ) : null}
      <PrimaryButton disabled={busy} label={busy ? 'Saving' : 'Save'} onPress={submit} />
      <TextButton label="Cancel" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: 16 } });
