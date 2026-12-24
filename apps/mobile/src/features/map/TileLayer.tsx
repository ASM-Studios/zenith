import { useCallback, useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { tileSource } from './map-request.ts';
import type { MapTile } from './tile-grid.ts';
import { tileStatus, type TileResults } from './tile-status.ts';
import type { TileAddress } from './tile-url.ts';

export interface TileLayerProps {
  source: string;
  urlOf: (source: string, tile: TileAddress) => string;
  tiles: readonly MapTile[];
  opacity: number;
  onSettled: (source: string, healthy: boolean) => void;
}

export function TileLayer({ source, urlOf, tiles, opacity, onSettled }: TileLayerProps) {
  const [results, setResults] = useState<TileResults>({});
  const status = tileStatus(
    tiles.map(({ key }) => key),
    results,
  );

  const record = useCallback(
    (key: string, loaded: boolean) =>
      setResults((current) => (current[key] === loaded ? current : { ...current, [key]: loaded })),
    [],
  );

  useEffect(() => {
    if (status !== 'loading') onSettled(source, status === 'healthy');
  }, [status, source, onSettled]);

  return (
    <View style={[StyleSheet.absoluteFill, { opacity }]}>
      {tiles.map((tile) => (
        <Image
          key={tile.key}
          source={tileSource(urlOf(source, tile), Platform.OS)}
          fadeDuration={0}
          onLoad={() => record(tile.key, true)}
          onError={() => record(tile.key, false)}
          style={[styles.tile, { left: tile.left, top: tile.top, width: tile.size, height: tile.size }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ tile: { position: 'absolute' } });
