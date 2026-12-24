import type { HourlyForecast } from '@zenith/core';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { ConditionIcon } from './ConditionIcon.tsx';
import { formatHour, formatPercent, formatSpeed, formatTemperature, optional } from './weather-format.ts';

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

  return (
    <ol className="weather-hourly" tabIndex={0} aria-label={t('weather.hourly.title')}>
      {hours.map((hour) => (
        <li className="weather-hourly__hour" key={hour.time}>
          <time dateTime={hour.time}>{formatHour(hour.time, language)}</time>
          <ConditionIcon condition={hour.condition} size={24} />
          <span>{formatTemperature(hour.temperatureCelsius, language)}</span>
          {details(hour, language, t).map(([key, value]) => (value === null ? null : <span key={key}>{value}</span>))}
        </li>
      ))}
    </ol>
  );
}
