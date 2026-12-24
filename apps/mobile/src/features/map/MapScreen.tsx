import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { usePlace } from '../location/PlaceProvider.tsx';
import { MoveButtons } from './MoveButtons.tsx';
import { useMapCamera } from './useMapCamera.tsx';
import { WeatherMap } from './WeatherMap.tsx';

export function MapScreen() {
  const theme = useTheme();
  const { place } = usePlace();
  const [healthy, setHealthy] = useState(true);
  const controls = useMapCamera(place);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <WeatherMap place={place} controls={controls} onHealth={setHealthy} />
      <ScrollView style={styles.details} contentContainerStyle={styles.content}>
        {healthy ? null : (
          <Text accessibilityRole="alert" style={{ color: theme.text }}>
            The background map cannot be loaded right now. The rest of the screen keeps working.
          </Text>
        )}
        <MoveButtons move={controls.move} recenter={controls.recenter} />
        <Text style={{ color: theme.mutedText }}>
          The map images come straight from OpenStreetMap, which receives your IP address and the area shown.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  details: { flex: 2 },
  content: { padding: 16, gap: 12 },
});
