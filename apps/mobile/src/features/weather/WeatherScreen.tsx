import { ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import { usePlace } from '../location/PlaceProvider.tsx';
import { CurrentPanel } from './CurrentPanel.tsx';
import { DailyPanel } from './DailyPanel.tsx';
import { HourlyPanel } from './HourlyPanel.tsx';
import { SourcePreferencesProvider } from './SourcePreferencesProvider.tsx';

export function WeatherScreen() {
  const theme = useTheme();
  const { place } = usePlace();
  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        Weather
      </Text>
      {place === null ? (
        <Text style={[textStyle(15, 400), { color: theme.mutedText }]}>
          Choose a place on the Home tab to see its weather.
        </Text>
      ) : (
        <SourcePreferencesProvider>
          <CurrentPanel key={`now:${place.latitude},${place.longitude}`} place={place} />
          <HourlyPanel key={`hourly:${place.latitude},${place.longitude}`} place={place} />
          <DailyPanel key={`daily:${place.latitude},${place.longitude}`} place={place} />
        </SourcePreferencesProvider>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  title: textStyle(32, 600),
});
