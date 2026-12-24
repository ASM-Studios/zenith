import type { RadarFrame } from '@zenith/core';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { FavoritePicker } from '../locations/FavoritePicker.tsx';
import { useFavorites } from '../locations/useFavorites.ts';
import { AuroraLegend } from '../space/AuroraLegend.tsx';
import { useAuroraOval } from '../space/useAuroraOval.ts';
import { weatherLocation } from '../weather/weather-location.ts';
import { auroraImageUrl } from './aurora-image-url.ts';
import { CloudPanel } from './CloudPanel.tsx';
import { LayerToggles, type EnabledLayers, type MapLayer } from './LayerToggles.tsx';
import { loadCloudTime, loadRadarFrames } from './map-feeds.ts';
import type { TileLayerId } from './map-view.ts';
import { PlaceSummary } from './PlaceSummary.tsx';
import { RadarPanel } from './RadarPanel.tsx';
import { useLayerFeed } from './useLayerFeed.ts';
import { usePlayback } from './usePlayback.ts';
import { WeatherMap } from './WeatherMap.tsx';

const NO_FRAMES: RadarFrame[] = [];

export function MapPage() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const { favorites, ready } = useFavorites();
  const location = weatherLocation(params, favorites);
  const [enabled, setEnabled] = useState<EnabledLayers>({ radar: true, clouds: false, aurora: false });
  const [healthy, setHealthy] = useState<Record<TileLayerId, boolean>>({ base: true, radar: true, clouds: true });
  const [radarBusy, setRadarBusy] = useState(false);

  const radarFeed = useLayerFeed(enabled.radar, loadRadarFrames);
  const cloudFeed = useLayerFeed(enabled.clouds, loadCloudTime);
  const aurora = useAuroraOval();
  const frames = enabled.radar && radarFeed.kind === 'ready' ? radarFeed.data : NO_FRAMES;
  const playback = usePlayback(frames, radarBusy);
  const auroraPoints = aurora.kind === 'ready' ? aurora.data.points : null;
  const auroraUrl = useMemo(
    () => (enabled.aurora && auroraPoints ? auroraImageUrl(auroraPoints) : null),
    [enabled.aurora, auroraPoints],
  );

  const reportHealth = useCallback(
    (layer: TileLayerId, ok: boolean) =>
      setHealthy((current) => (current[layer] === ok ? current : { ...current, [layer]: ok })),
    [],
  );

  function toggleLayer(layer: MapLayer) {
    playback.pause();
    setEnabled((current) => ({ ...current, [layer]: !current[layer] }));
  }

  if (!location && !ready) {
    return null;
  }

  const name = location && (location.name ?? t('locations.coordinates', location));

  return (
    <div className="weather-page">
      <h1>{name === null ? t('map.title') : t('map.titleAround', { name })}</h1>
      {location && <FavoritePicker favorites={favorites} location={location} />}
      <LayerToggles enabled={enabled} onToggle={toggleLayer} />
      {!healthy.base && (
        <p className="weather-unavailable" role="alert">
          {t('map.baseUnavailable')}
        </p>
      )}
      <WeatherMap
        latitude={location?.latitude ?? null}
        longitude={location?.longitude ?? null}
        radarTileUrl={frames[playback.index]?.tileUrl ?? null}
        cloudTime={enabled.clouds && cloudFeed.kind === 'ready' ? cloudFeed.data : null}
        auroraUrl={auroraUrl}
        onHealth={reportHealth}
        onRadarBusy={setRadarBusy}
        onMoveStart={playback.pause}
      />
      <p className="weather-map__note">
        {t('map.privacy')} <Link to={`/${i18n.language}/privacy`}>{t('map.privacyLink')}</Link>
      </p>
      {enabled.radar && <RadarPanel feed={radarFeed} healthy={healthy.radar} playback={playback} />}
      {enabled.clouds && <CloudPanel feed={cloudFeed} healthy={healthy.clouds} />}
      {enabled.aurora && <AuroraLegend state={aurora} />}
      <PlaceSummary location={location} />
    </div>
  );
}
