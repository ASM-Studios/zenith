import { HourlyForecastSchema } from '@zenith/core';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { Place } from '../location/place.ts';
import { hourlyCards, HOURLY_COUNT, HOURLY_TITLE } from './hourly-content.ts';
import { TemperatureCurve } from './TemperatureCurve.tsx';
import { CARD_GAP, CARD_WIDTH, SLOT_HEIGHT } from './temperature-curve.ts';
import { WeatherIcon } from './WeatherIcon.tsx';
import { WeatherPanel } from './WeatherPanel.tsx';

const hourlySchema = HourlyForecastSchema.array();
const CURVE_TOP = 64;

export function HourlyPanel({ place }: { place: Pick<Place, 'latitude' | 'longitude'> }) {
  const theme = useTheme();
  return (
    <WeatherPanel title={HOURLY_TITLE} place={place} dataType="hourly" schema={hourlySchema}>
      {(data) => {
        const cards = hourlyCards(data);
        const temperatures = data.slice(0, HOURLY_COUNT).map((hour) => hour.temperatureCelsius);
        return (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.row}>
              {cards.map((card) => {
                const text = card.now ? theme.onInverse : theme.text;
                const muted = card.now ? theme.onInverseMuted : theme.mutedText;
                return (
                  <View
                    key={card.key}
                    accessible
                    accessibilityLabel={`${card.hour}, ${card.temperature}${card.rain === null ? '' : `, ${card.rain} rain`}`}
                    style={[
                      styles.card,
                      {
                        backgroundColor: card.now ? theme.inverse : theme.tile,
                        borderColor: card.now ? theme.inverse : theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.hour, { color: muted }]}>{card.hour}</Text>
                    <WeatherIcon name={card.icon} size={20} color={text} />
                    <View style={styles.slot} />
                    <Text style={[styles.temperature, { color: text }]}>{card.temperature}</Text>
                    <Text style={[styles.rain, { color: muted }]}>{card.rain ?? ''}</Text>
                  </View>
                );
              })}
              <TemperatureCurve
                temperatures={temperatures}
                nowFill={theme.inverse}
                cardFill={theme.tile}
                top={CURVE_TOP}
              />
            </View>
          </ScrollView>
        );
      }}
    </WeatherPanel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: CARD_GAP },
  card: {
    width: CARD_WIDTH,
    height: 180,
    borderWidth: 1,
    borderRadius: 14,
    paddingTop: 12,
    alignItems: 'center',
    gap: 8,
  },
  hour: { ...textStyle(12, 500), height: 16 },
  slot: { height: SLOT_HEIGHT },
  temperature: { ...textStyle(15, 500), height: 20 },
  rain: { ...textStyle(12, 500), height: 16 },
});
