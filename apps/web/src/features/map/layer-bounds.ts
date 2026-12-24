import type { LatLngBoundsLiteral } from 'leaflet';

interface LayerBox {
  readonly south: number;
  readonly west: number;
  readonly north: number;
  readonly east: number;
}

export function boundsOf({ south, west, north, east }: LayerBox): LatLngBoundsLiteral {
  return [
    [south, west],
    [north, east],
  ];
}
