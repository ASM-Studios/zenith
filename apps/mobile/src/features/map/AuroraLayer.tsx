import type { AuroraMercatorImage } from '@zenith/core';
import { useMemo } from 'react';
import { Image, StyleSheet } from 'react-native';
import { auroraPatch } from './aurora-patch.ts';
import type { MapCamera, MapSize } from './map-camera.ts';

export function AuroraLayer({ image, camera, size }: { image: AuroraMercatorImage; camera: MapCamera; size: MapSize }) {
  const patch = useMemo(() => auroraPatch(image, camera, size), [image, camera, size]);
  if (patch === null) return null;
  const { uri, ...box } = patch;
  return <Image source={{ uri }} fadeDuration={0} resizeMode="stretch" style={[styles.patch, box]} />;
}

const styles = StyleSheet.create({ patch: { position: 'absolute' } });
