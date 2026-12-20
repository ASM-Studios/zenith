import { useTranslation } from 'react-i18next';
import { WeatherSection } from '../weather/WeatherSection.tsx';
import { formatTime } from '../weather/weather-format.ts';
import { loadFlares } from './space-feeds.ts';
import { useSpaceReading } from './useSpaceReading.ts';

const LATEST_FLARES = 5;

export function FlaresPanel() {
  const { t, i18n } = useTranslation();
  const state = useSpaceReading(loadFlares);

  return (
    <WeatherSection title={t('space.flares.title')} state={state}>
      {(flares) => (
        <div className="space-panel">
          {flares.length === 0 ? (
            <p>{t('space.flares.none')}</p>
          ) : (
            <ul className="space-panel__list">
              {flares
                .toSorted((first, second) => Date.parse(second.beginTime) - Date.parse(first.beginTime))
                .slice(0, LATEST_FLARES)
                .map((flare) => (
                  <li key={flare.beginTime}>
                    {t('space.flares.entry', {
                      classification: flare.classification,
                      time: formatTime(flare.beginTime, i18n.language),
                    })}
                  </li>
                ))}
            </ul>
          )}
          <p className="space-panel__legend">{t('space.flares.legend')}</p>
        </div>
      )}
    </WeatherSection>
  );
}
