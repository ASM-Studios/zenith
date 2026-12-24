import { Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { SpaceReading } from '../space/reading-state.ts';
import type { AuroraOval } from './map-feeds.ts';
import { auroraLegend, auroraPeakLines, utcTime } from './map-text.ts';
import { MapLegend } from './MapLegend.tsx';
import { MapSection } from './MapSection.tsx';
import type { LayerFeed } from './useLayerFeed.tsx';

export function AuroraPanel({ feed }: { feed: LayerFeed<SpaceReading<AuroraOval>> }) {
  const theme = useTheme();
  return (
    <MapSection title="Aurora forecast" feed={feed}>
      {({ data, status }) => (
        <>
          <Text style={{ color: theme.text }}>
            {`Forecast for ${utcTime(data.forecastTime)}, from the OVATION model.`}
          </Text>
          {status === 'stale' ? <Text style={{ color: theme.mutedText }}>This reading is out of date.</Text> : null}
          <MapLegend title="Chance of an aurora overhead. Under 2 % is not drawn." entries={auroraLegend} />
          {auroraPeakLines(data.points).map((line) => (
            <Text key={line} style={{ color: theme.text }}>
              {line}
            </Text>
          ))}
        </>
      )}
    </MapSection>
  );
}
