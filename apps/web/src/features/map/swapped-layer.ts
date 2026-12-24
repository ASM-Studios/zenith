import type { GridLayer, Map as LeafletMap } from 'leaflet';
import { watchTiles } from './tile-health.ts';

interface SwappedLayerEvents {
  onHealth: (healthy: boolean) => void;
  onBusy: (busy: boolean) => void;
}

interface SwappedLayer {
  show: (next: GridLayer | null) => void;
}

export function createSwappedLayer(map: LeafletMap, { onHealth, onBusy }: SwappedLayerEvents): SwappedLayer {
  let shown: GridLayer | null = null;
  let incoming: GridLayer | null = null;

  function settle(layer: GridLayer | null) {
    shown?.remove();
    shown = layer;
    incoming = null;
    onBusy(false);
  }

  return {
    show(next) {
      incoming?.remove();
      incoming = next;
      if (next === null) {
        onHealth(true);
        settle(null);
        return;
      }
      onBusy(true);
      watchTiles(next, onHealth);
      next.once('load', () => {
        if (next === incoming) settle(next);
      });
      next.addTo(map);
      if (!next.isLoading()) settle(next);
    },
  };
}
