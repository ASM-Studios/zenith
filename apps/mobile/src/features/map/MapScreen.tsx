import { auroraMercatorImage, type RadarFrame } from '@zenith/core';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../../api/api.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { usePlace } from '../location/PlaceProvider.tsx';
import { AuroraPanel } from './AuroraPanel.tsx';
import { CloudPanel } from './CloudPanel.tsx';
import { LayerToggles, type EnabledLayers, type MapLayer } from './LayerToggles.tsx';
import { loadAuroraOval, loadCloudTime, loadRadarFrames } from './map-feeds.ts';
import { MoveButtons } from './MoveButtons.tsx';
import { PlaceAurora } from './PlaceAurora.tsx';
import { RadarPanel } from './RadarPanel.tsx';
import { useLayerFeed } from './useLayerFeed.tsx';
import { useMapCamera } from './useMapCamera.tsx';
import { usePlayback } from './usePlayback.tsx';
import { WeatherMap, type TileLayerId } from './WeatherMap.tsx';

const NO_FRAMES: RadarFrame[] = [];
const loadOval = () => loadAuroraOval(api);

export function MapScreen() {
  const theme = useTheme();
  const { place } = usePlace();
  const [enabled, setEnabled] = useState<EnabledLayers>({ radar: true, clouds: false, aurora: false });
  const [healthy, setHealthy] = useState<Record<TileLayerId, boolean>>({ base: true, radar: true, clouds: true });
  const [radarBusy, setRadarBusy] = useState(false);

  const radarFeed = useLayerFeed(enabled.radar, loadRadarFrames);
  const cloudFeed = useLayerFeed(enabled.clouds, loadCloudTime);
  const auroraFeed = useLayerFeed(enabled.aurora, loadOval);
  const frames = enabled.radar && radarFeed.kind === 'ready' ? radarFeed.data : NO_FRAMES;
  const playback = usePlayback(frames, radarBusy);
  const controls = useMapCamera(place, playback.pause);
  const auroraPoints = enabled.aurora && auroraFeed.kind === 'ready' ? auroraFeed.data.data.points : null;
  const auroraImage = useMemo(() => (auroraPoints === null ? null : auroraMercatorImage(auroraPoints)), [auroraPoints]);

  const reportHealth = useCallback(
    (layer: TileLayerId, ok: boolean) =>
      setHealthy((current) => (current[layer] === ok ? current : { ...current, [layer]: ok })),
    [],
  );

  function toggleLayer(layer: MapLayer) {
    playback.pause();
    setEnabled((current) => ({ ...current, [layer]: !current[layer] }));
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <WeatherMap
        place={place}
        controls={controls}
        radarTileUrl={frames[playback.index]?.tileUrl ?? null}
        cloudTime={enabled.clouds && cloudFeed.kind === 'ready' ? cloudFeed.data : null}
        auroraImage={auroraImage}
        onHealth={reportHealth}
        onRadarBusy={setRadarBusy}
        onMoveStart={playback.pause}
      />
      <ScrollView style={styles.details} contentContainerStyle={styles.content}>
        {healthy.base ? null : (
          <Text accessibilityRole="alert" style={{ color: theme.text }}>
            The background map cannot be loaded right now. The rest of the screen keeps working.
          </Text>
        )}
        <LayerToggles enabled={enabled} onToggle={toggleLayer} />
        <MoveButtons move={controls.move} recenter={controls.recenter} />
        {enabled.radar ? <RadarPanel feed={radarFeed} healthy={healthy.radar} playback={playback} /> : null}
        {enabled.clouds ? <CloudPanel feed={cloudFeed} healthy={healthy.clouds} /> : null}
        {enabled.aurora ? <AuroraPanel feed={auroraFeed} /> : null}
        {place === null ? (
          <Text style={{ color: theme.text }}>Choose a place on the Home tab to read its aurora chance as text.</Text>
        ) : (
          <PlaceAurora
            key={`${place.latitude},${place.longitude}`}
            latitude={place.latitude}
            longitude={place.longitude}
          />
        )}
        <Text style={{ color: theme.mutedText }}>
          The map images come straight from OpenStreetMap, RainViewer and EUMETSAT, which receive your IP address and
          the area shown.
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
