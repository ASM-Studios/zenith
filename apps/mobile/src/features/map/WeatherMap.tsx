import { BASE_MAP, MAP_MAX_ZOOM, MAP_MIN_ZOOM } from '@zenith/core';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { Place } from '../location/place.ts';
import { screenPosition, type MapSize } from './map-camera.ts';
import { mapLabel } from './map-text.ts';
import { MapButton } from './MapButton.tsx';
import { MapCredits } from './MapCredits.tsx';
import { MapSurface } from './MapSurface.tsx';
import { visibleTiles } from './tile-grid.ts';
import { TileLayer } from './TileLayer.tsx';
import type { MapControls } from './useMapCamera.tsx';

interface WeatherMapProps {
  place: Place | null;
  controls: MapControls;
  onHealth: (healthy: boolean) => void;
}

const MARKER_SIZE = 20;

export function WeatherMap({ place, controls, onHealth }: WeatherMapProps) {
  const { camera, setCamera, zoom } = controls;
  const theme = useTheme();
  const [size, setSize] = useState<MapSize>({ width: 0, height: 0 });

  const baseTiles = useMemo(() => visibleTiles(camera, size), [camera, size]);
  const marker = place === null ? null : screenPosition(place, camera, size);

  return (
    <View style={styles.frame}>
      <View style={[styles.map, { backgroundColor: theme.border }]}>
        <MapSurface
          label={mapLabel(place?.name ?? null, camera)}
          camera={camera}
          size={size}
          onCamera={setCamera}
          onSize={setSize}
        >
          <TileLayer source={BASE_MAP.tileUrl} tiles={baseTiles} onSettled={onHealth} />
          {marker === null ? null : (
            <View style={[styles.marker, { left: marker.x - MARKER_SIZE / 2, top: marker.y - MARKER_SIZE / 2 }]} />
          )}
        </MapSurface>
        <View style={styles.zoom}>
          <MapButton label="Zoom in" icon="add" disabled={camera.zoom >= MAP_MAX_ZOOM} onPress={() => zoom(1)} />
          <MapButton label="Zoom out" icon="remove" disabled={camera.zoom <= MAP_MIN_ZOOM} onPress={() => zoom(-1)} />
        </View>
      </View>
      <MapCredits credits={[BASE_MAP.credit]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 3 },
  map: { flex: 1, overflow: 'hidden' },
  zoom: { position: 'absolute', top: 8, right: 8, gap: 8 },
  marker: {
    position: 'absolute',
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderRadius: MARKER_SIZE / 2,
    borderWidth: 3,
    borderColor: '#ffffff',
    backgroundColor: '#d32f2f',
  },
});
