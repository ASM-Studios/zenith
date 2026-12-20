import { useTranslation } from 'react-i18next';
import { WeatherSection } from '../weather/WeatherSection.tsx';
import { formatDecimal, formatTime, optional } from '../weather/weather-format.ts';
import { loadSolarWind } from './space-feeds.ts';
import { useSpaceReading } from './useSpaceReading.ts';

export function SolarWindPanel() {
  const { t, i18n } = useTranslation();
  const state = useSpaceReading(loadSolarWind);
  const noValue = t('space.noValue');

  return (
    <WeatherSection title={t('space.solarWind.title')} state={state}>
      {(wind) => (
        <div className="space-panel">
          <p className="space-panel__time">
            {t('space.solarWind.measuredAt', { time: formatTime(wind.time, i18n.language) })}
          </p>
          <dl className="space-panel__facts">
            <dt>{t('space.solarWind.speed')}</dt>
            <dd>
              {optional(wind.speedKmPerSecond, (value) =>
                t('space.solarWind.speedValue', { value: formatDecimal(value, i18n.language, 0) }),
              ) ?? noValue}
            </dd>
            <dt>{t('space.solarWind.density')}</dt>
            <dd>
              {optional(wind.densityPerCubicCentimeter, (value) =>
                t('space.solarWind.densityValue', { value: formatDecimal(value, i18n.language) }),
              ) ?? noValue}
            </dd>
            <dt>{t('space.solarWind.bz')}</dt>
            <dd>
              {optional(wind.bzNanotesla, (value) =>
                t('space.solarWind.bzValue', { value: formatDecimal(value, i18n.language) }),
              ) ?? noValue}
            </dd>
          </dl>
          <p className="space-panel__legend">{t('space.solarWind.legend')}</p>
        </div>
      )}
    </WeatherSection>
  );
}
