import { StyleSheet, View } from 'react-native';
import { MapButton } from './MapButton.tsx';
import type { MapControls } from './useMapCamera.tsx';

const STEP = 128;

export function MoveButtons({ move, recenter }: Pick<MapControls, 'move' | 'recenter'>) {
  return (
    <View style={styles.buttons}>
      <MapButton label="Move the map west" icon="arrow-back" onPress={() => move(-STEP, 0)} />
      <MapButton label="Move the map north" icon="arrow-up" onPress={() => move(0, -STEP)} />
      <MapButton label="Move the map south" icon="arrow-down" onPress={() => move(0, STEP)} />
      <MapButton label="Move the map east" icon="arrow-forward" onPress={() => move(STEP, 0)} />
      <MapButton label="Center the map again" icon="locate" onPress={recenter} />
    </View>
  );
}

const styles = StyleSheet.create({ buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } });
