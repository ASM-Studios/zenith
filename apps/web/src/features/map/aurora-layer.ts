import { AURORA_CREDIT, AURORA_IMAGE_BOUNDS } from '@zenith/core';
import { imageOverlay, layerGroup, type Layer } from 'leaflet';
import { boundsOf } from './layer-bounds.ts';
import { creditLink } from './layer-credit.ts';

const WORLD_COPIES = [-360, 0, 360];

export function auroraLayer(imageUrl: string): Layer {
  const { west, east } = AURORA_IMAGE_BOUNDS;
  const attribution = creditLink(AURORA_CREDIT);
  return layerGroup(
    WORLD_COPIES.map((shift) =>
      imageOverlay(imageUrl, boundsOf({ ...AURORA_IMAGE_BOUNDS, west: west + shift, east: east + shift }), {
        attribution,
      }),
    ),
  );
}
