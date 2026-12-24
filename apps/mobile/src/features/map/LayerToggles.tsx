import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';

const layers = [
  { id: 'radar', name: 'Rain radar' },
  { id: 'clouds', name: 'Clouds' },
  { id: 'aurora', name: 'Aurora' },
] as const;

export type MapLayer = (typeof layers)[number]['id'];
export type EnabledLayers = Record<MapLayer, boolean>;

interface LayerTogglesProps {
  enabled: EnabledLayers;
  onToggle: (layer: MapLayer) => void;
}

export function LayerToggles({ enabled, onToggle }: LayerTogglesProps) {
  const theme = useTheme();
  return (
    <View style={styles.layers}>
      {layers.map(({ id, name }) => (
        <Pressable
          key={id}
          accessibilityRole="checkbox"
          accessibilityLabel={`${name} layer`}
          accessibilityState={{ checked: enabled[id] }}
          onPress={() => onToggle(id)}
          style={styles.layer}
        >
          <Ionicons name={enabled[id] ? 'checkbox' : 'square-outline'} size={24} color={theme.accent} />
          <Text style={{ color: theme.text }}>{name}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layers: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 },
  layer: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
