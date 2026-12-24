import type { GeoPoint } from '@zenith/core';
import { useCallback } from 'react';
import { Text } from 'react-native';
import { api } from '../../api/api.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { loadPlaceAurora } from './map-feeds.ts';
import { placeAuroraLine } from './map-text.ts';
import { MapSection } from './MapSection.tsx';
import { useLayerFeed } from './useLayerFeed.tsx';

export function PlaceAurora({ latitude, longitude }: GeoPoint) {
  const theme = useTheme();
  const load = useCallback(() => loadPlaceAurora(api, { latitude, longitude }), [latitude, longitude]);
  const feed = useLayerFeed(true, load);
  return (
    <MapSection title="Aurora chance here" feed={feed}>
      {({ data, status, attributionName }) => (
        <>
          <Text style={{ color: theme.text }}>{placeAuroraLine(data.probabilityPercent, data.forecastTime)}</Text>
          {status === 'stale' ? <Text style={{ color: theme.mutedText }}>This reading is out of date.</Text> : null}
          <Text style={{ color: theme.mutedText }}>{`Source: ${attributionName}`}</Text>
        </>
      )}
    </MapSection>
  );
}
