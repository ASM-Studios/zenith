import { useCallback, useEffect, useState } from 'react';
import { TileLayer, type TileLayerProps } from './TileLayer.tsx';

interface SwappedTileLayerProps extends Omit<TileLayerProps, 'onSettled'> {
  onHealth: (healthy: boolean) => void;
  onBusy?: (busy: boolean) => void;
}

export function SwappedTileLayer({ source, opacity, onHealth, onBusy, ...layer }: SwappedTileLayerProps) {
  const [shown, setShown] = useState<string | null>(null);
  const busy = source !== shown;
  const sources = shown === null || shown === source ? [source] : [shown, source];

  const settle = useCallback(
    (settled: string, healthy: boolean) => {
      if (settled !== source) return;
      setShown(settled);
      onHealth(healthy);
    },
    [source, onHealth],
  );

  useEffect(() => {
    onBusy?.(busy);
    return () => onBusy?.(false);
  }, [busy, onBusy]);

  useEffect(() => () => onHealth(true), [onHealth]);

  return sources.map((candidate) => (
    <TileLayer
      key={candidate}
      {...layer}
      source={candidate}
      opacity={candidate === shown || shown === null ? opacity : 0}
      onSettled={settle}
    />
  ));
}
