import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/api.ts';
import type { Place } from '../location/place.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import {
  indicatorBars,
  indicatorLabel,
  indicatorLegend,
  indicatorRows,
  indicatorSummary,
} from './indicator-content.ts';
import { loadIndicator } from './indicator-feed.ts';
import { useSettledReading } from './useSettledReading.tsx';

const CHART_HEIGHT = 96;

export function IndicatorChart({ place }: { place: Pick<Place, 'latitude' | 'longitude'> }) {
  const theme = useTheme();
  const [showRows, setShowRows] = useState(false);
  const { latitude, longitude } = place;
  const load = useMemo(() => () => loadIndicator(api, { latitude, longitude }), [latitude, longitude]);
  const state = useSettledReading(load);

  return (
    <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        Hourly aurora chances
      </Text>
      {state.kind === 'loading' ? <Text style={{ color: theme.mutedText }}>Loading</Text> : null}
      {state.kind === 'unavailable' ? (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          This data is unavailable right now.
        </Text>
      ) : null}
      {state.kind === 'ready' ? (
        <View style={styles.body}>
          <Text style={{ color: theme.text }}>{indicatorSummary(state.reading.data)}</Text>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={indicatorLabel(state.reading.data)}
            style={[styles.chart, { borderColor: theme.border }]}
          >
            {indicatorBars(state.reading.data).map((bar) => (
              <View key={bar.time} style={styles.column}>
                <View
                  style={[
                    styles.visibility,
                    { backgroundColor: theme.mutedText, height: (bar.visibilityPercent / 100) * CHART_HEIGHT },
                  ]}
                />
                {bar.auroraScore === null ? null : (
                  <View
                    style={[
                      styles.aurora,
                      { backgroundColor: theme.accent, height: (bar.auroraScore / 100) * CHART_HEIGHT },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
          <Text style={[styles.note, { color: theme.mutedText }]}>{indicatorLegend}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showRows }}
            onPress={() => setShowRows((shown) => !shown)}
          >
            <Text style={{ color: theme.accent }}>
              {showRows ? 'Hide the values hour by hour' : 'Show the values hour by hour'}
            </Text>
          </Pressable>
          {showRows
            ? indicatorRows(state.reading.data).map((row) => (
                <Text key={row} style={[styles.note, { color: theme.text }]}>
                  {row}
                </Text>
              ))
            : null}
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
  body: { gap: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_HEIGHT, borderBottomWidth: 1, gap: 1 },
  column: { flex: 1, height: CHART_HEIGHT, justifyContent: 'flex-end', alignItems: 'center' },
  visibility: { width: '100%', opacity: 0.45 },
  aurora: { position: 'absolute', bottom: 0, width: '50%' },
  note: { fontSize: 13 },
});
