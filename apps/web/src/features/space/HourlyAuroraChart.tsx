import { bestHour, type IndicatorHour } from '@zenith/core';
import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SourceAttribution } from '../weather/SourceAttribution.tsx';
import { WeatherSection } from '../weather/WeatherSection.tsx';
import { formatDecimal, formatHour } from '../weather/weather-format.ts';
import type { WeatherLocation } from '../weather/weather-location.ts';
import { loadIndicator } from './indicator-feed.ts';
import { useSpaceReading } from './useSpaceReading.ts';

const CHART_WIDTH = 480;
const CHART_HEIGHT = 120;

function Bars({ hours }: { hours: readonly IndicatorHour[] }) {
  const step = CHART_WIDTH / hours.length;
  return (
    <>
      {hours.map((hour, index) => (
        <g key={hour.time}>
          <rect
            className="hourly-chart__visibility"
            x={index * step + 1}
            width={step - 2}
            y={CHART_HEIGHT - ((hour.visibilityPercent ?? 0) / 100) * CHART_HEIGHT}
            height={((hour.visibilityPercent ?? 0) / 100) * CHART_HEIGHT}
          />
          {hour.auroraScore !== null && (
            <rect
              className="hourly-chart__aurora"
              x={index * step + step / 4}
              width={step / 2}
              y={CHART_HEIGHT - (hour.auroraScore / 100) * CHART_HEIGHT}
              height={(hour.auroraScore / 100) * CHART_HEIGHT}
            />
          )}
        </g>
      ))}
    </>
  );
}

function HourTable({ hours }: { hours: readonly IndicatorHour[] }) {
  const { t, i18n } = useTranslation();
  const percent = (value: number | null) =>
    value === null ? t('space.noValue') : t('space.indicator.percent', { value: formatDecimal(value, i18n.language) });
  return (
    <details className="hourly-chart__table">
      <summary>{t('space.indicator.tableSummary')}</summary>
      <table>
        <thead>
          <tr>
            <th scope="col">{t('space.indicator.hour')}</th>
            <th scope="col">{t('space.indicator.visibility')}</th>
            <th scope="col">{t('space.indicator.score')}</th>
          </tr>
        </thead>
        <tbody>
          {hours.map((hour) => (
            <tr key={hour.time}>
              <th scope="row">{formatHour(hour.time, i18n.language)}</th>
              <td>{percent(hour.visibilityPercent)}</td>
              <td>{percent(hour.auroraScore)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function ChartBody({ hours }: { hours: readonly IndicatorHour[] }) {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const best = bestHour(hours);
  const summary = best
    ? t('space.indicator.best', {
        time: formatHour(best.time, i18n.language),
        value: formatDecimal(best.visibilityPercent ?? 0, i18n.language),
      })
    : t('space.indicator.noDarkHour');
  return (
    <div className="space-panel">
      <p className="space-panel__value" id={titleId}>
        {summary}
      </p>
      <svg
        className="hourly-chart"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-labelledby={titleId}
        preserveAspectRatio="none"
      >
        <Bars hours={hours} />
      </svg>
      <p className="space-panel__legend">{t('space.indicator.legend')}</p>
      <HourTable hours={hours} />
    </div>
  );
}

export function HourlyAuroraChart({ location }: { location: Pick<WeatherLocation, 'latitude' | 'longitude'> }) {
  const { t } = useTranslation();
  const { latitude, longitude } = location;
  const load = useMemo(() => () => loadIndicator({ latitude, longitude }), [latitude, longitude]);
  const state = useSpaceReading(load);

  return (
    <WeatherSection title={t('space.indicator.title')} state={state}>
      {({ hours, spaceAttribution }) => (
        <>
          <ChartBody hours={hours} />
          <SourceAttribution attribution={spaceAttribution} />
          <p className="weather-attribution">{t('space.indicator.lightPollution')}</p>
        </>
      )}
    </WeatherSection>
  );
}
