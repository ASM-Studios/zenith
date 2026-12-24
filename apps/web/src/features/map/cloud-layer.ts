import { CLOUDS, cloudCredit, MAP_MAX_ZOOM } from '@zenith/core';
import { tileLayer, type GridLayer } from 'leaflet';
import { boundsOf } from './layer-bounds.ts';
import { creditLink } from './layer-credit.ts';

const Z_INDEX = 2;

export function cloudLayer(time: string): GridLayer {
  return tileLayer.wms(`${CLOUDS.wmsUrl}?time=${encodeURIComponent(time)}`, {
    layers: CLOUDS.wmsLayer,
    format: 'image/png',
    transparent: true,
    version: '1.3.0',
    tileSize: CLOUDS.tileSize,
    bounds: boundsOf(CLOUDS.bounds),
    maxZoom: MAP_MAX_ZOOM,
    opacity: 0.6,
    zIndex: Z_INDEX,
    crossOrigin: 'anonymous',
    attribution: creditLink(cloudCredit(time)),
  });
}
