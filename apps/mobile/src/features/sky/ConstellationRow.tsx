import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { ConstellationRowContent } from './constellation-rows.ts';

type Props = {
  row: ConstellationRowContent;
  highlighted: boolean;
  drawn: boolean;
  onToggleHidden: (constellation: string) => void;
  onSelect: (constellation: string) => void;
};

export const ConstellationRow = memo(function ConstellationRow({
  row,
  highlighted,
  drawn,
  onToggleHidden,
  onSelect,
}: Props) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: drawn }}
        accessibilityLabel={row.toggleLabel}
        onPress={() => onToggleHidden(row.constellation)}
        style={styles.toggle}
      >
        <Ionicons name={drawn ? 'checkbox' : 'square-outline'} color={theme.accent} size={24} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: highlighted }}
        accessibilityLabel={row.label}
        accessibilityHint={row.hint}
        onPress={() => onSelect(row.constellation)}
        style={[
          styles.body,
          highlighted ? styles.highlighted : null,
          { borderColor: highlighted ? theme.accent : theme.border },
        ]}
      >
        <View style={styles.heading}>
          <Text style={[styles.name, { color: theme.text }]}>{row.name}</Text>
          {row.onMap ? (
            <Text style={[styles.badge, { color: theme.text, borderColor: theme.accent }]}>Visible now</Text>
          ) : null}
        </View>
        {row.details.map((detail) => (
          <Text key={detail} style={[styles.detail, { color: theme.mutedText }]}>
            {detail}
          </Text>
        ))}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  toggle: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, minHeight: 48, borderWidth: 2, borderRadius: 8, padding: 8, gap: 2 },
  highlighted: { borderStyle: 'dashed' },
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '600' },
  badge: { fontSize: 12, borderWidth: 1, borderRadius: 999, paddingHorizontal: 6 },
  detail: { fontSize: 14 },
});
