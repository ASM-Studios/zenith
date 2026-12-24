import type { NotificationRule } from '@zenith/core';
import { StyleSheet, Text, View } from 'react-native';
import type { Choice } from '../../components/ChoiceGroup.tsx';
import { SwitchRow } from '../../components/SwitchRow.tsx';
import { TextButton } from '../../components/TextButton.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { ruleCooldown, ruleTitle } from './rule-text.ts';

type RuleRowProps = {
  rule: NotificationRule;
  places: Choice<string>[];
  busy: boolean;
  onToggle: (rule: NotificationRule) => void;
  onEdit: (rule: NotificationRule) => void;
  onRemove: (rule: NotificationRule) => void;
};

export function RuleRow({ rule, places, busy, onToggle, onEdit, onRemove }: RuleRowProps) {
  const theme = useTheme();
  const title = ruleTitle(rule, places);
  return (
    <View style={[styles.row, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={{ color: theme.mutedText }}>{ruleCooldown(rule)}</Text>
      <SwitchRow
        accessibilityLabel={`Enable the rule ${title}`}
        disabled={busy}
        label="Enabled"
        onChange={() => onToggle(rule)}
        value={rule.enabled}
      />
      <View style={styles.actions}>
        <TextButton
          accessibilityLabel={`Edit the rule ${title}`}
          disabled={busy}
          label="Edit"
          onPress={() => onEdit(rule)}
        />
        <TextButton
          accessibilityLabel={`Remove the rule ${title}`}
          disabled={busy}
          label="Remove"
          onPress={() => onRemove(rule)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { borderWidth: 1, borderRadius: 8, padding: 12, gap: 4 },
  title: { fontSize: 16, fontWeight: '600' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
});
