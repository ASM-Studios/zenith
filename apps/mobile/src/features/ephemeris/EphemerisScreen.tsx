import { dayBounds, localDay, localMidnight, referenceInstant, skyOver, skySnapshot, timeZoneAt } from '@zenith/core';
import type { SkyDay } from '@zenith/core';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { Place } from '../location/place.ts';
import { usePlace } from '../location/PlaceProvider.tsx';
import { ephemerisSections } from './ephemeris-rows.ts';
import { EphemerisSectionView } from './EphemerisSectionView.tsx';
import { SkyChart } from './SkyChart.tsx';
import { shiftDay } from './shift-day.ts';

const MINUTE_MS = 60_000;

function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), MINUTE_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function EphemerisBody({ place }: { place: Place }) {
  const theme = useTheme();
  const now = useNow();
  const [offset, setOffset] = useState(0);
  const timeZone = useMemo(() => timeZoneAt(place), [place]);
  const day = shiftDay(localDay(now, timeZone), offset);
  const bounds = useMemo(() => dayBounds(day, timeZone), [day, timeZone]);
  const window = useMemo(
    () => skyOver(place, { ...bounds, reference: localMidnight(day, timeZone) }),
    [place, bounds, day, timeZone],
  );
  const reference = referenceInstant(day, timeZone, now);
  const snapshot = useMemo(() => skySnapshot(place, reference), [place, reference]);
  const sections = useMemo(() => {
    const sky: SkyDay = { ...window, reference, ...snapshot };
    return ephemerisSections(sky, timeZone);
  }, [window, reference, snapshot, timeZone]);

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.place, { color: theme.text }]}>
        {place.name}
      </Text>
      <Text style={{ color: theme.mutedText }}>{`${day} (${timeZone})`}</Text>
      <View style={styles.days}>
        <PrimaryButton label="Previous day" onPress={() => setOffset((current) => current - 1)} />
        <PrimaryButton label="Next day" onPress={() => setOffset((current) => current + 1)} />
      </View>
      <SkyChart
        position={place}
        sky={{ ...window, reference, ...snapshot }}
        from={bounds.from}
        to={bounds.to}
        timeZone={timeZone}
        now={now}
      />
      {sections.map((section) => (
        <EphemerisSectionView key={section.title} section={section} />
      ))}
    </ScrollView>
  );
}

export function EphemerisScreen() {
  const { place } = usePlace();
  const theme = useTheme();

  if (place === null) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.mutedText }}>Choose a place on Home to see its ephemeris.</Text>
      </View>
    );
  }

  return <EphemerisBody key={`${place.latitude},${place.longitude}`} place={place} />;
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 12 },
  place: { fontSize: 24, fontWeight: '700' },
  days: { flexDirection: 'row', gap: 12 },
});
