import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WeatherDataType } from '@zenith/core';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { server } from '../../api/api.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { Place } from '../location/place.ts';
import { useSettledReading } from '../space/useSettledReading.tsx';
import { ReadingStatus } from './ReadingStatus.tsx';
import { SourceSelector } from './SourceSelector.tsx';
import { useSourcePreferences } from './SourcePreferencesProvider.tsx';
import { useSourceChoices } from './useSourceChoices.tsx';
import { createMobileWeatherClient, mobileWeatherProviders } from './weather-client.ts';
import { loadWeatherReading, type Schema } from './weather-reading.ts';

type WeatherPanelProps<T> = {
  title: string;
  place: Pick<Place, 'latitude' | 'longitude'>;
  dataType: WeatherDataType;
  schema: Schema<T>;
  children: (data: T) => ReactNode;
};

export function WeatherPanel<T>({ title, place, dataType, schema, children }: WeatherPanelProps<T>) {
  const theme = useTheme();
  const { latitude, longitude } = place;
  const { preferences, choose } = useSourcePreferences();
  const choices = useSourceChoices(dataType, { latitude, longitude });
  const preferred = preferences[dataType] ?? null;
  const client = useMemo(
    () =>
      createMobileWeatherClient({
        apiBaseUrl: server.get(),
        storage: AsyncStorage,
        providers: mobileWeatherProviders(),
      }),
    [],
  );
  const load = useMemo(
    () => () =>
      loadWeatherReading(client, dataType, { latitude, longitude }, schema, preferred === null ? [] : [preferred]),
    [client, latitude, longitude, dataType, schema, preferred],
  );
  const state = useSettledReading(load);

  return (
    <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text accessibilityRole="header" style={[styles.heading, { color: theme.text }]}>
        {title}
      </Text>
      <SourceSelector
        label={`${title} source`}
        choices={choices}
        value={preferred}
        onChange={(id) => choose(dataType, id)}
      />
      {state.kind === 'loading' ? <Text style={[styles.text, { color: theme.mutedText }]}>Loading</Text> : null}
      {state.kind === 'unavailable' ? (
        <Text accessibilityRole="alert" style={[styles.text, { color: theme.text }]}>
          The weather is unavailable right now.
        </Text>
      ) : null}
      {state.kind === 'ready' ? (
        <View style={styles.body}>
          {children(state.reading.data)}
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
  text: textStyle(15, 400),
  source: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  note: textStyle(12, 400),
});
