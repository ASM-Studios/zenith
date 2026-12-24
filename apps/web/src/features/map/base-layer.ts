import { BASE_MAP, MAP_MAX_ZOOM } from '@zenith/core';
import { tileLayer, type GridLayer } from 'leaflet';
import { creditLink } from './layer-credit.ts';

const Z_INDEX = 1;

export function baseLayer(): GridLayer {
  return tileLayer(BASE_MAP.tileUrl, {
    maxZoom: MAP_MAX_ZOOM,
    zIndex: Z_INDEX,
    attribution: creditLink(BASE_MAP.credit),
  });
}
