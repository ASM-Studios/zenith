import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { panelAccessibilityLabel } from './space-content.ts';
import type { SpacePanelSpec } from './space-feeds.ts';
import { useSpacePanel } from './useSpacePanel.tsx';

export function SpacePanel({ spec }: { spec: SpacePanelSpec }) {
  const theme = useTheme();
  const state = useSpacePanel(spec);

  return (
    <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        {spec.title}
      </Text>
      {state.kind === 'loading' ? <Text style={{ color: theme.mutedText }}>Loading</Text> : null}
      {state.kind === 'unavailable' ? (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          This data is unavailable right now.
        </Text>
      ) : null}
      {state.kind === 'ready' ? (
        <View
          accessible
          accessibilityLabel={panelAccessibilityLabel(spec.title, state.reading.data)}
          style={styles.body}
        >
          {state.reading.data.lines.map((line) => (
            <Text key={line} style={{ color: theme.text }}>
              {line}
            </Text>
          ))}
          <Text style={[styles.note, { color: theme.mutedText }]}>{state.reading.data.legend}</Text>
          {state.reading.status === 'stale' ? (
            <Text style={[styles.note, { color: theme.mutedText }]}>This reading is out of date.</Text>
          ) : null}
          <Text style={[styles.note, { color: theme.mutedText }]}>{`Source: ${state.reading.attributionName}`}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
  body: { gap: 4 },
  note: { fontSize: 13 },
});
