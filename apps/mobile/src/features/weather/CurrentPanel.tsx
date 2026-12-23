import AsyncStorage from '@react-native-async-storage/async-storage';
import { CurrentConditionsSchema } from '@zenith/core';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { server } from '../../api/api.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { Place } from '../location/place.ts';
import { useSettledReading } from '../space/useSettledReading.tsx';
import { conditionIcon } from './condition-icons.ts';
import { currentHeadline, currentRows } from './current-content.ts';
import { ReadingStatus } from './ReadingStatus.tsx';
import { createMobileWeatherClient, mobileWeatherProviders } from './weather-client.ts';
import { loadWeatherReading } from './weather-reading.ts';
import { WeatherIcon } from './WeatherIcon.tsx';

export function CurrentPanel({ place }: { place: Pick<Place, 'latitude' | 'longitude'> }) {
  const theme = useTheme();
  const { latitude, longitude } = place;
  const load = useMemo(() => {
    const client = createMobileWeatherClient({
      apiBaseUrl: server.get(),
      storage: AsyncStorage,
      providers: mobileWeatherProviders(),
    });
    return () => loadWeatherReading(client, 'current', { latitude, longitude }, CurrentConditionsSchema);
  }, [latitude, longitude]);
  const state = useSettledReading(load);

  return (
    <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.heading, { color: theme.text }]}>
        Now
      </Text>
      {state.kind === 'loading' ? <Text style={[styles.text, { color: theme.mutedText }]}>Loading</Text> : null}
      {state.kind === 'unavailable' ? (
        <Text accessibilityRole="alert" style={[styles.text, { color: theme.text }]}>
          The weather is unavailable right now.
        </Text>
      ) : null}
      {state.kind === 'ready' ? (
        <View style={styles.body}>
          <View style={styles.headline}>
            <WeatherIcon name={conditionIcon(state.reading.data.condition)} size={64} />
            <Text style={[styles.degrees, { color: theme.text }]}>{currentHeadline(state.reading.data).degrees}</Text>
          </View>
          <Text style={[styles.condition, { color: theme.text }]}>{currentHeadline(state.reading.data).condition}</Text>
          {currentRows(state.reading.data).map((row) => (
            <Text key={row} style={[styles.text, { color: theme.mutedText }]}>
              {row}
            </Text>
          ))}
          <ReadingStatus reading={state.reading} />
          <View style={styles.source}>
            <View style={[styles.dot, { backgroundColor: theme.accent }]} />
            <Text style={[styles.note, { color: theme.mutedText }]}>{state.reading.attributionName}</Text>
          </View>
          <Text
            style={[styles.note, { color: theme.mutedText }]}
          >{`Weather data by ${state.reading.attributionName}`}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 16, padding: 24, gap: 12 },
  heading: textStyle(18, 600),
  body: { gap: 12 },
  headline: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  degrees: { ...textStyle(64, 300), lineHeight: 72 },
  condition: textStyle(18, 500),
  text: textStyle(15, 400),
  source: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  note: textStyle(12, 400),
});
