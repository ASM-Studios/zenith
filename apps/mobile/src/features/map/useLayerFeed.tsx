import { useEffect, useState } from 'react';
import { useActive } from './useActive.tsx';

const REFRESH_MS = 600_000;

export type LayerFeed<T> = { kind: 'loading' } | { kind: 'ready'; data: T } | { kind: 'unavailable' };

export function useLayerFeed<T>(enabled: boolean, load: () => Promise<T>): LayerFeed<T> {
  const active = useActive();
  const [feed, setFeed] = useState<LayerFeed<T>>({ kind: 'loading' });

  useEffect(() => {
    if (!enabled || !active) return undefined;
    let current = true;
    const refresh = async () => {
      const next = await load().then(
        (data): LayerFeed<T> => ({ kind: 'ready', data }),
        (): LayerFeed<T> => ({ kind: 'unavailable' }),
      );
      if (current) setFeed(next);
    };
    void refresh();
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [enabled, active, load]);

  return feed;
}
