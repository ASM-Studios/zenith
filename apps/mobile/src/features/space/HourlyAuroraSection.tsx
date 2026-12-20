import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { usePlace } from '../location/PlaceProvider.tsx';
import { IndicatorChart } from './IndicatorChart.tsx';

export function HourlyAuroraSection() {
  const theme = useTheme();
  const { place } = usePlace();

  if (place === null) {
    return (
      <View style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
          Hourly aurora chances
        </Text>
        <Text style={{ color: theme.mutedText }}>Choose a place on the Home tab to see its hourly aurora chances.</Text>
      </View>
    );
  }
  return <IndicatorChart key={`${place.latitude},${place.longitude}`} place={place} />;
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 },
  title: { fontSize: 18, fontWeight: '600' },
});
