import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { LegendEntry } from './map-text.ts';

export function MapLegend({ title, entries }: { title: string; entries: readonly LegendEntry[] }) {
  const theme = useTheme();
  return (
    <View style={styles.legend}>
      <Text style={{ color: theme.text }}>{title}</Text>
      {entries.map(({ label, color }) => (
        <View key={label} style={styles.entry}>
          <View style={[styles.swatch, { backgroundColor: color, borderColor: theme.mutedText }]} />
          <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { gap: 4 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 16, height: 16, borderWidth: 1, borderRadius: 4 },
  label: { flexShrink: 1 },
});
