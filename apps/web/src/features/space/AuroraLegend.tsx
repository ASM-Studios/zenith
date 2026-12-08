import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ReadingState } from '../weather/reading-state.ts';
import { WeatherSection } from '../weather/WeatherSection.tsx';
import { formatTime } from '../weather/weather-format.ts';
import type { AuroraOval } from './aurora-oval.ts';
import { auroraPeaks } from './aurora-peaks.ts';
import { auroraLegendStops } from './aurora-scale.ts';

function AuroraScale() {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <>
      <h3 id={titleId}>{t('space.aurora.scale')}</h3>
      <ul className="aurora-legend__scale" aria-labelledby={titleId}>
        <li>{t('space.aurora.stops.noActivity')}</li>
        {auroraLegendStops.map((stop) => (
          <li key={stop.percent}>
            <span className="aurora-legend__swatch" aria-hidden="true" style={{ background: stop.color }} />
            {t(`space.aurora.stops.${stop.percent}`)}
          </li>
        ))}
      </ul>
    </>
  );
}

function AuroraPeakLines({ oval }: { oval: AuroraOval }) {
  const { t } = useTranslation();
  const { north, south } = auroraPeaks(oval.points);

  return (
    <>
      <p className="aurora-legend__peak">
        {north === null ? t('space.aurora.noPeakNorth') : t('space.aurora.peakNorth', north)}
      </p>
      <p className="aurora-legend__peak">
        {south === null ? t('space.aurora.noPeakSouth') : t('space.aurora.peakSouth', south)}
      </p>
    </>
  );
}

export function AuroraLegend({ state }: { state: ReadingState<AuroraOval> }) {
  const { t, i18n } = useTranslation();

  return (
    <WeatherSection title={t('space.aurora.title')} state={state}>
      {(oval) => (
        <div className="aurora-legend">
          <p className="aurora-legend__forecast">
            {t('space.aurora.forecast', { time: formatTime(oval.forecastTime, i18n.language) })}
          </p>
          <AuroraScale />
          <AuroraPeakLines oval={oval} />
        </div>
      )}
    </WeatherSection>
  );
}
