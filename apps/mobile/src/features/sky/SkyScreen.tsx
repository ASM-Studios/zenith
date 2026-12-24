import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { Place } from '../location/place.ts';
import { usePlace } from '../location/PlaceProvider.tsx';
import { ConstellationList } from './ConstellationList.tsx';
import { SkyMap } from './SkyMap.tsx';
import { SkyMapLegend } from './SkyMapLegend.tsx';
import { SkyTimeControl } from './SkyTimeControl.tsx';
import { MAGNITUDE_LIMIT, useSky } from './useSky.tsx';

function SkyBody({ place }: { place: Place }) {
  const theme = useTheme();
  const sky = useSky(place);
  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text accessibilityRole="header" style={[styles.place, { color: theme.text }]}>
        {`Sky over ${place.name}`}
      </Text>
      <SkyTimeControl instant={sky.instant} timeZone={sky.timeZone} onChange={sky.chooseInstant} onNow={sky.goToNow} />
      <SkyMap
        map={sky.map}
        figures={sky.figures}
        instant={sky.instant}
        timeZone={sky.timeZone}
        highlighted={sky.highlighted}
        hidden={sky.hidden}
        onSelect={sky.select}
      />
      <SkyMapLegend map={sky.map} magnitudeLimit={MAGNITUDE_LIMIT} />
      <ConstellationList
        night={sky.night}
        visibilities={sky.visibilities}
        timeZone={sky.timeZone}
        highlighted={sky.highlighted}
        onMap={sky.onMap}
        hidden={sky.hidden}
        onToggleHidden={sky.toggleHidden}
        onShowAll={sky.showAll}
        onHideAll={sky.hideAll}
        onSelect={sky.select}
      />
    </ScrollView>
  );
}

export function SkyScreen() {
  const { place } = usePlace();
  const theme = useTheme();

  if (place === null) {
    return (
      <View style={[styles.empty, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.mutedText }}>Choose a place on Home to see its sky.</Text>
      </View>
    );
  }

  return <SkyBody key={`${place.latitude},${place.longitude}`} place={place} />;
}

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 12 },
  place: { fontSize: 24, fontWeight: '700' },
});
