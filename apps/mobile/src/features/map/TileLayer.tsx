import { useCallback, useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { tileSource } from './map-request.ts';
import type { MapTile } from './tile-grid.ts';
import { tileStatus, type TileResults } from './tile-status.ts';
import { tileUrl } from './tile-url.ts';

interface TileLayerProps {
  source: string;
  tiles: readonly MapTile[];
  onSettled: (healthy: boolean) => void;
}

export function TileLayer({ source, tiles, onSettled }: TileLayerProps) {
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
    if (status !== 'loading') onSettled(status === 'healthy');
  }, [status, onSettled]);

  return (
    <View style={StyleSheet.absoluteFill}>
      {tiles.map((tile) => (
        <Image
          key={tile.key}
          source={tileSource(tileUrl(source, tile), Platform.OS)}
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
