import { Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { utcTime } from './map-text.ts';
import { MapSection } from './MapSection.tsx';
import type { LayerFeed } from './useLayerFeed.tsx';

export function CloudPanel({ feed, healthy }: { feed: LayerFeed<string>; healthy: boolean }) {
  const theme = useTheme();
  return (
    <MapSection title="Clouds" feed={feed} healthy={healthy}>
      {(time) => (
        <>
          <Text style={{ color: theme.text }}>{`Satellite image from ${utcTime(time)}.`}</Text>
          <Text style={{ color: theme.text }}>
            Infrared image: the whiter an area, the colder and higher the clouds. Low clouds look gray, like the ground,
            and cold ground can look like clouds.
          </Text>
          <Text style={{ color: theme.mutedText }}>
            Meteosat covers Europe, Africa, the Middle East and the Atlantic. Nothing is drawn elsewhere.
          </Text>
        </>
      )}
    </MapSection>
  );
}
