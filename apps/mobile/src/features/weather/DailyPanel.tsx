import { DailyForecastSchema } from '@zenith/core';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { Place } from '../location/place.ts';
import { dailyRows } from './daily-content.ts';
import { WeatherIcon } from './WeatherIcon.tsx';
import { WeatherPanel } from './WeatherPanel.tsx';

const dailySchema = DailyForecastSchema.array();

export function DailyPanel({ place }: { place: Pick<Place, 'latitude' | 'longitude'> }) {
  const theme = useTheme();
  return (
    <WeatherPanel title="Next 7 days" place={place} dataType="daily" schema={dailySchema}>
      {(data) =>
        dailyRows(data).map((row) => (
          <View key={row.key} style={styles.row}>
            <Text style={[styles.day, { color: theme.text }]}>{row.day}</Text>
            <WeatherIcon name={row.icon} size={20} color={theme.text} />
            <Text style={[styles.degrees, styles.min, { color: theme.mutedText }]}>{row.min}</Text>
            <View style={[styles.track, { backgroundColor: theme.subtle }]}>
              <View
                style={[
                  styles.range,
                  {
                    backgroundColor: theme.accent,
                    left: `${row.barStart * 100}%`,
                    width: `${(row.barEnd - row.barStart) * 100}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.degrees, { color: theme.text }]}>{row.max}</Text>
          </View>
        ))
      }
    </WeatherPanel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  day: { ...textStyle(15, 500), width: 96 },
  degrees: { ...textStyle(15, 500), width: 36 },
  min: { textAlign: 'right' },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  range: { position: 'absolute', top: 0, bottom: 0, borderRadius: 3, minWidth: 6 },
});
