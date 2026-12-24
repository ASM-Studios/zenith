import {
  AURORA_CREDIT,
  BASE_MAP,
  cloudCredit,
  CLOUDS,
  MAP_MAX_ZOOM,
  MAP_MIN_ZOOM,
  RADAR,
  type AuroraMercatorImage,
} from '@zenith/core';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { Place } from '../location/place.ts';
import { AuroraLayer } from './AuroraLayer.tsx';
import { cloudTiles, cloudTileUrl } from './cloud-tiles.ts';
import { screenPosition, type MapSize } from './map-camera.ts';
import { mapLabel } from './map-text.ts';
import { MapButton } from './MapButton.tsx';
import { MapCredits } from './MapCredits.tsx';
import { MapSurface } from './MapSurface.tsx';
import { SwappedTileLayer } from './SwappedTileLayer.tsx';
import { visibleTiles, type TileGrid } from './tile-grid.ts';
import { tileUrl } from './tile-url.ts';
import { TileLayer } from './TileLayer.tsx';
import type { MapControls } from './useMapCamera.tsx';

export type TileLayerId = 'base' | 'radar' | 'clouds';

interface WeatherMapProps {
  place: Place | null;
  controls: MapControls;
  radarTileUrl: string | null;
  cloudTime: string | null;
  auroraImage: AuroraMercatorImage | null;
  onHealth: (layer: TileLayerId, healthy: boolean) => void;
  onRadarBusy: (busy: boolean) => void;
  onMoveStart: () => void;
}

const BASE_GRID: TileGrid = { tileSize: 256, maxTileZoom: MAP_MAX_ZOOM };
const CLOUD_GRID: TileGrid = { tileSize: CLOUDS.tileSize, maxTileZoom: MAP_MAX_ZOOM };
const RADAR_GRID: TileGrid = { tileSize: RADAR.tileSize, maxTileZoom: RADAR.maxTileZoom };
const MARKER_SIZE = 20;

export function WeatherMap(props: WeatherMapProps) {
  const { place, controls, radarTileUrl, cloudTime, auroraImage, onHealth, onRadarBusy, onMoveStart } = props;
  const { camera, setCamera, zoom } = controls;
  const theme = useTheme();
  const [size, setSize] = useState<MapSize>({ width: 0, height: 0 });

  const baseTiles = useMemo(() => visibleTiles(camera, size, BASE_GRID), [camera, size]);
  const radarTiles = useMemo(() => visibleTiles(camera, size, RADAR_GRID), [camera, size]);
  const visibleClouds = useMemo(() => cloudTiles(visibleTiles(camera, size, CLOUD_GRID)), [camera, size]);
  const onBaseSettled = useCallback((_source: string, healthy: boolean) => onHealth('base', healthy), [onHealth]);
  const onRadarHealth = useCallback((healthy: boolean) => onHealth('radar', healthy), [onHealth]);
  const onCloudHealth = useCallback((healthy: boolean) => onHealth('clouds', healthy), [onHealth]);

  const marker = place === null ? null : screenPosition(place, camera, size);
  const credits = [
    BASE_MAP.credit,
    ...(radarTileUrl === null ? [] : [RADAR.credit]),
    ...(cloudTime === null ? [] : [cloudCredit(cloudTime)]),
    ...(auroraImage === null ? [] : [AURORA_CREDIT]),
  ];

  return (
    <View style={styles.frame}>
      <View style={[styles.map, { backgroundColor: theme.border }]}>
        <MapSurface
          label={mapLabel(place?.name ?? null, camera)}
          camera={camera}
          size={size}
          onCamera={setCamera}
          onGestureStart={onMoveStart}
          onSize={setSize}
        >
          <TileLayer
            source={BASE_MAP.tileUrl}
            urlOf={tileUrl}
            tiles={baseTiles}
            opacity={1}
            onSettled={onBaseSettled}
          />
          {cloudTime === null ? null : (
            <SwappedTileLayer
              source={cloudTime}
              urlOf={cloudTileUrl}
              tiles={visibleClouds}
              opacity={0.6}
              onHealth={onCloudHealth}
            />
          )}
          {radarTileUrl === null ? null : (
            <SwappedTileLayer
              source={radarTileUrl}
              urlOf={tileUrl}
              tiles={radarTiles}
              opacity={0.75}
              onHealth={onRadarHealth}
              onBusy={onRadarBusy}
            />
          )}
          {auroraImage === null ? null : <AuroraLayer image={auroraImage} camera={camera} size={size} />}
          {marker === null ? null : (
            <View style={[styles.marker, { left: marker.x - MARKER_SIZE / 2, top: marker.y - MARKER_SIZE / 2 }]} />
          )}
        </MapSurface>
        <View style={styles.zoom}>
          <MapButton label="Zoom in" icon="add" disabled={camera.zoom >= MAP_MAX_ZOOM} onPress={() => zoom(1)} />
          <MapButton label="Zoom out" icon="remove" disabled={camera.zoom <= MAP_MIN_ZOOM} onPress={() => zoom(-1)} />
        </View>
      </View>
      <MapCredits credits={credits} />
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
