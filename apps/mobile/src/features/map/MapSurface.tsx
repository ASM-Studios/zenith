import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { MapSize } from './map-camera.ts';

interface MapSurfaceProps {
  label: string;
  onSize: (size: MapSize) => void;
  children: ReactNode;
}

export function MapSurface({ label, onSize, children }: MapSurfaceProps) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent }) => onSize(nativeEvent.layout)}
    >
      {children}
    </View>
  );
}
