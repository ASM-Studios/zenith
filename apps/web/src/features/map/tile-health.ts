import type { GridLayer } from 'leaflet';

export function watchTiles(layer: GridLayer, onHealth: (healthy: boolean) => void): void {
  let loaded = 0;
  let failed = 0;
  layer.on('loading', () => {
    loaded = 0;
    failed = 0;
  });
  layer.on('tileload', () => {
    loaded += 1;
  });
  layer.on('tileerror', () => {
    failed += 1;
  });
  layer.on('load', () => {
    if (loaded + failed > 0) {
      onHealth(loaded > 0);
    }
  });
}
