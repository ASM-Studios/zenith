import type { SkyMap as SkyMapData, SkyMapLine } from '@zenith/core';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { figureAt } from './figure-at.ts';
import { mapLabel } from './map-content.ts';
import { SkyDrawing } from './SkyDrawing.tsx';

type Props = {
  map: SkyMapData;
  figures: ReadonlyMap<string, readonly SkyMapLine[]>;
  instant: Date;
  timeZone: string;
  highlighted: string | null;
  hidden: ReadonlySet<string>;
  onSelect: (constellation: string) => void;
};

export function SkyMap({ map, figures, instant, timeZone, highlighted, hidden, onSelect }: Props) {
  const [mapWidth, setMapWidth] = useState(0);
  const selectTouched = ({ nativeEvent }: GestureResponderEvent) => {
    const point = { x: nativeEvent.locationX, y: nativeEvent.locationY };
    const constellation = figureAt({ point, mapWidth }, figures, hidden);
    if (constellation !== null) onSelect(constellation);
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={mapLabel({ map, instant, timeZone, highlighted })}
      style={styles.map}
    >
      <Pressable
        accessible={false}
        focusable={false}
        importantForAccessibility="no-hide-descendants"
        onLayout={({ nativeEvent }) => setMapWidth(nativeEvent.layout.width)}
        onPress={selectTouched}
      >
        <View pointerEvents="none">
          <SkyDrawing map={map} figures={figures} highlighted={highlighted} hidden={hidden} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { width: '100%', maxWidth: 512, alignSelf: 'center' },
});
