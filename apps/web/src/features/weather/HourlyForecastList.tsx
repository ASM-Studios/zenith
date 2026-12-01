import type { HourlyForecast } from '@zenith/core';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { ConditionIcon } from './ConditionIcon.tsx';
import { cssVariables } from './css-variables.ts';
import { dayMarkers } from './hourly-days.ts';
import { HOURLY_CARD_GAP, HOURLY_CARD_WIDTH } from './hourly-layout.ts';
import { TemperatureCurve } from './TemperatureCurve.tsx';
import { TemperatureValue } from './TemperatureValue.tsx';
import { formatHour, formatPercent, formatSpeed, optional } from './weather-format.ts';

const cardSizes = cssVariables({
  '--hourly-card-width': `${HOURLY_CARD_WIDTH}px`,
  '--hourly-card-gap': `${HOURLY_CARD_GAP}px`,
});

function details(hour: HourlyForecast, language: string, t: TFunction): [string, string | null][] {
  return [
    [
      'precipitation',
      optional(hour.precipitationProbabilityPercent, (v) =>
        t('weather.hourly.precipitation', { value: formatPercent(v, language) }),
      ),
    ],
    ['wind', optional(hour.windSpeedKmh, (v) => formatSpeed(v, language))],
    [
      'cloudCover',
      optional(hour.cloudCoverPercent, (v) => t('weather.hourly.cloudCover', { value: formatPercent(v, language) })),
    ],
  ];
}

export function HourlyForecastList({ hours }: { hours: readonly HourlyForecast[] }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const markers = dayMarkers(
    hours.map((hour) => hour.time),
    language,
  );

  return (
    <div className="weather-hourly" style={cardSizes}>
      <TemperatureCurve temperatures={hours.map((hour) => hour.temperatureCelsius)} />
      <ol className="weather-hourly__list">
        {hours.map((hour, index) => (
          <li className="weather-hourly__hour" key={hour.time}>
            <span className="weather-hourly__day">{markers[index]}</span>
            <time dateTime={hour.time}>{formatHour(hour.time, language)}</time>
            <ConditionIcon condition={hour.condition} size={24} />
            <TemperatureValue celsius={hour.temperatureCelsius} language={language} />
            {details(hour, language, t).map(([key, value]) => (value === null ? null : <span key={key}>{value}</span>))}
          </li>
        ))}
      </ol>
    </div>
  );
}
