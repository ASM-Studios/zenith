import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { EphemerisSection } from './ephemeris-rows.ts';

export function EphemerisSectionView({ section }: { section: EphemerisSection }) {
  const theme = useTheme();
  return (
    <View
      accessibilityLabel={section.title}
      style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}
    >
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {section.title}
      </Text>
      {section.rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={[styles.label, { color: theme.mutedText }]}>{row.label}</Text>
          <Text style={[styles.value, { color: theme.text }]}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { borderWidth: 1, borderRadius: 8, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 14, flexShrink: 0 },
  value: { fontSize: 14, flexShrink: 1, textAlign: 'right' },
});
