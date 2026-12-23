import { CurrentConditionsSchema } from '@zenith/core';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { Place } from '../location/place.ts';
import { conditionIcon } from './condition-icons.ts';
import { currentHeadline, currentRows } from './current-content.ts';
import { RowTexts } from './RowTexts.tsx';
import { WeatherIcon } from './WeatherIcon.tsx';
import { WeatherPanel } from './WeatherPanel.tsx';

export function CurrentPanel({ place }: { place: Pick<Place, 'latitude' | 'longitude'> }) {
  const theme = useTheme();
  return (
    <WeatherPanel title="Now" place={place} dataType="current" schema={CurrentConditionsSchema}>
      {(data) => (
        <>
          <View style={styles.headline}>
            <WeatherIcon name={conditionIcon(data.condition)} size={64} />
            <Text style={[styles.degrees, { color: theme.text }]}>{currentHeadline(data).degrees}</Text>
          </View>
          <Text style={[styles.condition, { color: theme.text }]}>{currentHeadline(data).condition}</Text>
          <RowTexts rows={currentRows(data)} />
        </>
      )}
    </WeatherPanel>
  );
}

const styles = StyleSheet.create({
  headline: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  degrees: { ...textStyle(64, 300), lineHeight: 72 },
  condition: textStyle(18, 500),
});
