import { MAP_MAX_ZOOM, MAP_MIN_ZOOM, type GeoPoint } from '@zenith/core';
import { circleMarker, control, map as createMap, type Layer } from 'leaflet';
import { baseLayer } from './base-layer.ts';
import { watchTiles } from './tile-health.ts';

interface MapViewOptions {
  zoomInLabel: string;
  zoomOutLabel: string;
  animated: boolean;
  onHealth: (healthy: boolean) => void;
}

export interface MapView {
  showPlace: (place: GeoPoint | null) => void;
  dispose: () => void;
}

const DEFAULT_CENTER: GeoPoint = { latitude: 48, longitude: 10 };
const DEFAULT_ZOOM = 4;
const PLACE_ZOOM = 5;

export function mountMapView(container: HTMLElement, options: MapViewOptions): MapView {
  const map = createMap(container, {
    center: [DEFAULT_CENTER.latitude, DEFAULT_CENTER.longitude],
    zoom: DEFAULT_ZOOM,
    minZoom: MAP_MIN_ZOOM,
    maxZoom: MAP_MAX_ZOOM,
    zoomControl: false,
    worldCopyJump: true,
    scrollWheelZoom: false,
    fadeAnimation: false,
    zoomAnimation: options.animated,
    inertia: options.animated,
  });
  map.attributionControl.setPrefix(false);
  control.zoom({ zoomInTitle: options.zoomInLabel, zoomOutTitle: options.zoomOutLabel }).addTo(map);

  const base = baseLayer();
  watchTiles(base, options.onHealth);
  base.addTo(map);

  let marker: Layer | null = null;

  return {
    showPlace(place) {
      marker?.remove();
      marker = null;
      if (place === null) return;
      marker = circleMarker([place.latitude, place.longitude], {
        radius: 7,
        weight: 3,
        color: '#ffffff',
        fillColor: '#d32f2f',
        fillOpacity: 1,
        interactive: false,
      }).addTo(map);
      map.setView([place.latitude, place.longitude], PLACE_ZOOM, { animate: false });
    },
    dispose: () => {
      map.remove();
    },
  };
}
