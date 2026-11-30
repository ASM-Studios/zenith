import { useTranslation } from 'react-i18next';
import type { WeatherReading } from '@zenith/weather';
import { formatTime } from './weather-format.ts';

type Props = { reading: WeatherReading };

export function ReadingStatus({ reading }: Props) {
  const { t, i18n } = useTranslation();
  const time = formatTime(reading.updatedAt, i18n.language);
  return (
    <>
      <p className="weather-updated">{t('weather.updated', { time })}</p>
      {reading.status === 'stale' && (
        <p className="weather-stale" role="status">
          {t('weather.stale', { time })}
        </p>
      )}
    </>
  );
}
