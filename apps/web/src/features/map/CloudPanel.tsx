import { useTranslation } from 'react-i18next';
import { formatTime } from '../weather/weather-format.ts';
import { LayerPanel } from './LayerPanel.tsx';
import type { LayerFeed } from './useLayerFeed.ts';

export function CloudPanel({ feed, healthy }: { feed: LayerFeed<string>; healthy: boolean }) {
  const { t, i18n } = useTranslation();
  return (
    <LayerPanel title={t('map.clouds.name')} feed={feed} healthy={healthy}>
      {(time) => (
        <>
          <p>{t('map.clouds.time', { time: formatTime(time, i18n.language) })}</p>
          <p>{t('map.clouds.legend')}</p>
          <p>{t('map.clouds.coverage')}</p>
        </>
      )}
    </LayerPanel>
  );
}
