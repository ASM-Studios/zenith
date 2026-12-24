import { MAP_MAX_ZOOM, RADAR } from '@zenith/core';
import { tileLayer, type GridLayer } from 'leaflet';
import { creditLink } from './layer-credit.ts';

const Z_INDEX = 3;

export function radarLayer(tileUrl: string): GridLayer {
  return tileLayer(tileUrl, {
    tileSize: RADAR.tileSize,
    zoomOffset: -1,
    maxNativeZoom: RADAR.maxTileZoom + 1,
    maxZoom: MAP_MAX_ZOOM,
    opacity: 0.75,
    zIndex: Z_INDEX,
    crossOrigin: 'anonymous',
    attribution: creditLink(RADAR.credit),
  });
}
