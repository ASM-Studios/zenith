import type { GeoPoint } from '@zenith/core';
import { useCallback, useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mountMapView, type MapView, type TileLayerId } from './map-view.ts';

interface WeatherMapProps {
  latitude: number | null;
  longitude: number | null;
  radarTileUrl: string | null;
  cloudTime: string | null;
  auroraUrl: string | null;
  onHealth: (layer: TileLayerId, healthy: boolean) => void;
  onRadarBusy: (busy: boolean) => void;
  onMoveStart: () => void;
}

function placeOf(latitude: number | null, longitude: number | null): GeoPoint | null {
  return latitude === null || longitude === null ? null : { latitude, longitude };
}

export function WeatherMap(props: WeatherMapProps) {
  const { latitude, longitude, onHealth, onRadarBusy, onMoveStart } = props;
  const { t } = useTranslation();
  const hintId = useId();
  const [view, setView] = useState<MapView | null>(null);
  const zoomInLabel = t('map.zoomIn');
  const zoomOutLabel = t('map.zoomOut');

  const mountMap = useCallback(
    (container: HTMLDivElement) => {
      const mounted = mountMapView(container, {
        zoomInLabel,
        zoomOutLabel,
        animated: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onHealth,
        onRadarBusy,
        onMoveStart,
      });
      setView(mounted);
      return () => mounted.dispose();
    },
    [zoomInLabel, zoomOutLabel, onHealth, onRadarBusy, onMoveStart],
  );

  useEffect(() => view?.showPlace(placeOf(latitude, longitude)), [view, latitude, longitude]);
  useEffect(() => view?.showRadar(props.radarTileUrl), [view, props.radarTileUrl]);
  useEffect(() => view?.showClouds(props.cloudTime), [view, props.cloudTime]);
  useEffect(() => view?.showAurora(props.auroraUrl), [view, props.auroraUrl]);

  return (
    <div>
      <div ref={mountMap} className="weather-map" role="region" aria-label={t('map.label')} aria-describedby={hintId} />
      <p id={hintId} className="weather-map__note">
        {t('map.hint')}
      </p>
    </div>
  );
}
