import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import type { MapCamera, MapSize } from './map-camera.ts';
import { AT_REST, followTouches, settleCamera, type MapTouch, type MapTransform } from './touch-transform.ts';

interface MapSurfaceProps {
  label: string;
  camera: MapCamera;
  size: MapSize;
  onCamera: (camera: MapCamera) => void;
  onGestureStart: () => void;
  onSize: (size: MapSize) => void;
  children: ReactNode;
}

function touchesOf({ nativeEvent }: GestureResponderEvent): MapTouch[] {
  return nativeEvent.touches.map(({ identifier, locationX, locationY }) => ({
    id: String(identifier),
    x: locationX,
    y: locationY,
  }));
}

export function MapSurface({ label, camera, size, onCamera, onGestureStart, onSize, children }: MapSurfaceProps) {
  const touches = useRef<MapTouch[]>([]);
  const latest = useRef(AT_REST);
  const [transform, setTransform] = useState(AT_REST);

  function show(next: MapTransform) {
    latest.current = next;
    setTransform(next);
  }

  function follow(event: GestureResponderEvent) {
    const previous = touches.current;
    const current = touchesOf(event);
    touches.current = current;
    show(followTouches(latest.current, previous, current));
  }

  function settle() {
    touches.current = [];
    if (latest.current === AT_REST) return;
    onCamera(settleCamera(camera, latest.current, size));
    show(AT_REST);
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent }) => onSize(nativeEvent.layout)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event) => {
        touches.current = touchesOf(event);
        onGestureStart();
      }}
      onResponderMove={follow}
      onResponderRelease={settle}
      onResponderTerminate={settle}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.layers,
          { transform: [{ translateX: transform.x }, { translateY: transform.y }, { scale: transform.scale }] },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layers: { transformOrigin: 'top left' },
});
