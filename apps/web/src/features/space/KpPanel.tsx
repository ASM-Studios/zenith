import { useTranslation } from 'react-i18next';
import { WeatherSection } from '../weather/WeatherSection.tsx';
import { formatDecimal, formatTime } from '../weather/weather-format.ts';
import { kpLevel } from './kp-scale.ts';
import { loadKp } from './space-feeds.ts';
import { useSpaceReading } from './useSpaceReading.ts';

const FORECAST_ENTRIES = 8;

export function KpPanel() {
  const { t, i18n } = useTranslation();
  const state = useSpaceReading(loadKp);

  return (
    <WeatherSection title={t('space.kp.title')} state={state}>
      {({ current, forecast }) => (
        <div className="space-panel">
          <p className="space-panel__value">
            {t('space.kp.current', {
              kp: formatDecimal(current.kp, i18n.language),
              level: t(`space.kp.levels.${kpLevel(current.kp)}`),
            })}
          </p>
          <h3>{t('space.kp.forecast')}</h3>
          <ul className="space-panel__list">
            {forecast.slice(0, FORECAST_ENTRIES).map((entry) => (
              <li key={entry.time}>
                {t('space.kp.entry', {
                  time: formatTime(entry.time, i18n.language),
                  kp: formatDecimal(entry.kp, i18n.language),
                  status: t(`space.kp.status.${entry.status}`),
                })}
              </li>
            ))}
          </ul>
          <p className="space-panel__legend">{t('space.kp.legend')}</p>
        </div>
      )}
    </WeatherSection>
  );
}
