import { useTranslation } from 'react-i18next';
import { WeatherSection } from '../weather/WeatherSection.tsx';
import { formatDecimal, formatTime } from '../weather/weather-format.ts';
import { loadHemisphericPower } from './space-feeds.ts';
import { useSpaceReading } from './useSpaceReading.ts';

export function HemisphericPowerPanel() {
  const { t, i18n } = useTranslation();
  const state = useSpaceReading(loadHemisphericPower);

  return (
    <WeatherSection title={t('space.power.title')} state={state}>
      {(power) => (
        <div className="space-panel">
          <p className="space-panel__time">
            {t('space.power.forecast', { time: formatTime(power.forecastTime, i18n.language) })}
          </p>
          <dl className="space-panel__facts">
            <dt>{t('space.power.north')}</dt>
            <dd>{t('space.power.value', { value: formatDecimal(power.northGigawatts, i18n.language) })}</dd>
            <dt>{t('space.power.south')}</dt>
            <dd>{t('space.power.value', { value: formatDecimal(power.southGigawatts, i18n.language) })}</dd>
          </dl>
          <p className="space-panel__legend">{t('space.power.legend')}</p>
        </div>
      )}
    </WeatherSection>
  );
}
