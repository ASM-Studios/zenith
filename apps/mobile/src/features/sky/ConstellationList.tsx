import type { ConstellationVisibility, ObservingNight } from '@zenith/core';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { constellationRow, nightSummary } from './constellation-rows.ts';
import { ConstellationRow } from './ConstellationRow.tsx';

type Props = {
  night: ObservingNight | null;
  visibilities: readonly ConstellationVisibility[];
  timeZone: string;
  highlighted: string | null;
  onMap: ReadonlySet<string>;
  hidden: ReadonlySet<string>;
  onToggleHidden: (constellation: string) => void;
  onShowAll: () => void;
  onHideAll: () => void;
  onSelect: (constellation: string) => void;
};

export function ConstellationList({
  night,
  visibilities,
  timeZone,
  highlighted,
  onMap,
  hidden,
  onToggleHidden,
  onShowAll,
  onHideAll,
  onSelect,
}: Props) {
  const theme = useTheme();
  const rows = useMemo(
    () => visibilities.map((visibility) => constellationRow(visibility, timeZone, onMap.has(visibility.constellation))),
    [visibilities, timeZone, onMap],
  );

  return (
    <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        Visible constellations
      </Text>
      {nightSummary(night, rows.length, timeZone).map((line) => (
        <Text key={line} style={{ color: theme.mutedText }}>
          {line}
        </Text>
      ))}
      {rows.length === 0 ? null : (
        <View style={styles.actions}>
          <PrimaryButton label="Show all" onPress={onShowAll} />
          <PrimaryButton label="Hide all" onPress={onHideAll} />
        </View>
      )}
      {rows.map((row) => (
        <ConstellationRow
          key={row.constellation}
          row={row}
          highlighted={row.constellation === highlighted}
          drawn={!hidden.has(row.constellation)}
          onToggleHidden={onToggleHidden}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
