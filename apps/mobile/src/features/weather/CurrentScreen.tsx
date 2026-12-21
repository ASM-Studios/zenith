import { ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import { usePlace } from '../location/PlaceProvider.tsx';
import { CurrentPanel } from './CurrentPanel.tsx';

export function CurrentScreen() {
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
        <CurrentPanel key={`${place.latitude},${place.longitude}`} place={place} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  title: textStyle(32, 600),
});
