import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { LayerFeed } from './useLayerFeed.ts';

interface LayerPanelProps<T> {
  title: string;
  feed: LayerFeed<T>;
  healthy: boolean;
  children: (data: T) => ReactNode;
}

export function LayerPanel<T>({ title, feed, healthy, children }: LayerPanelProps<T>) {
  const { t } = useTranslation();
  const id = useId();
  const failed = feed.kind === 'unavailable' || !healthy;
  return (
    <section className="weather-section map-panel" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {feed.kind === 'loading' && <p className="weather-loading">{t('weather.loading')}</p>}
      {failed && (
        <p className="weather-unavailable" role="alert">
          {t('map.layerUnavailable')}
        </p>
      )}
      {feed.kind === 'ready' && children(feed.data)}
    </section>
  );
}
