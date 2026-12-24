import { useEffect, useState } from 'react';
import { useDocumentVisible } from './useDocumentVisible.ts';

export const FEED_REFRESH_MS = 600_000;

export type LayerFeed<T> = { kind: 'loading' } | { kind: 'ready'; data: T } | { kind: 'unavailable' };

export function useLayerFeed<T>(enabled: boolean, load: () => Promise<T>): LayerFeed<T> {
  const visible = useDocumentVisible();
  const [feed, setFeed] = useState<LayerFeed<T>>({ kind: 'loading' });

  useEffect(() => {
    if (!enabled || !visible) return undefined;
    let current = true;
    const refresh = async () => {
      const next = await load().then(
        (data): LayerFeed<T> => ({ kind: 'ready', data }),
        (): LayerFeed<T> => ({ kind: 'unavailable' }),
      );
      if (current) setFeed(next);
    };
    void refresh();
    const timer = setInterval(() => void refresh(), FEED_REFRESH_MS);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [enabled, visible, load]);

  return feed;
}
