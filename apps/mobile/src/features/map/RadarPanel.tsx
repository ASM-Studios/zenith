import type { RadarFrame } from '@zenith/core';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { radarLegend, utcTime } from './map-text.ts';
import { MapButton } from './MapButton.tsx';
import { MapLegend } from './MapLegend.tsx';
import { MapSection } from './MapSection.tsx';
import type { LayerFeed } from './useLayerFeed.tsx';
import type { Playback } from './usePlayback.tsx';

interface RadarPanelProps {
  feed: LayerFeed<RadarFrame[]>;
  healthy: boolean;
  playback: Playback;
}

export function RadarPanel({ feed, healthy, playback }: RadarPanelProps) {
  const theme = useTheme();
  const { index, playing, step, toggle } = playback;
  return (
    <MapSection title="Rain radar" feed={feed} healthy={healthy}>
      {(frames) => (
        <>
          <View style={styles.playback}>
            <MapButton label="Previous radar image" icon="play-skip-back" onPress={() => step(-1)} />
            <MapButton
              label={playing ? 'Pause the radar' : 'Play the radar'}
              icon={playing ? 'pause' : 'play'}
              onPress={toggle}
            />
            <MapButton label="Next radar image" icon="play-skip-forward" onPress={() => step(1)} />
            <Text accessibilityLiveRegion={playing ? 'none' : 'polite'} style={[styles.time, { color: theme.text }]}>
              {`${utcTime(frames[index]?.time ?? '')}, image ${index + 1} of ${frames.length}`}
            </Text>
          </View>
          <MapLegend title="Radar colors" entries={radarLegend} />
          <Text style={{ color: theme.mutedText }}>
            Radar images of the last two hours, 20 minutes apart. This is not a forecast, and an empty area may have no
            radar.
          </Text>
        </>
      )}
    </MapSection>
  );
}

const styles = StyleSheet.create({
  playback: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  time: { flexShrink: 1 },
});
