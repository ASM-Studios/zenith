import type { DailyForecast } from '@zenith/core';
import type { TFunction } from 'i18next';
import { Trans, useTranslation } from 'react-i18next';
import { ConditionIcon } from './ConditionIcon.tsx';
import { TemperatureValue } from './TemperatureValue.tsx';
import { formatDay, formatMillimeters, formatNumber, formatPercent, formatSpeed, optional } from './weather-format.ts';

function details(day: DailyForecast, language: string, t: TFunction): [string, string | null][] {
  return [
    ['precipitation', optional(day.precipitationSumMm, (v) => formatMillimeters(v, language))],
    [
      'probability',
      optional(day.precipitationProbabilityMaxPercent, (v) =>
        t('weather.daily.precipitation', { value: formatPercent(v, language) }),
      ),
    ],
    ['wind', optional(day.windSpeedMaxKmh, (v) => formatSpeed(v, language))],
    ['uvIndex', optional(day.uvIndexMax, (v) => t('weather.daily.uvIndex', { value: formatNumber(v, language) }))],
  ];
}

export function DailyForecastList({ days }: { days: readonly DailyForecast[] }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  return (
    <ol className="weather-daily">
      {days.map((day) => (
        <li className="weather-daily__day" key={day.date}>
          <time dateTime={day.date}>{formatDay(day.date, language)}</time>
          <ConditionIcon condition={day.condition} size={24} />
          <span>
            <Trans
              i18nKey="weather.daily.range"
              components={{
                min: <TemperatureValue celsius={day.temperatureMinCelsius} language={language} />,
                max: <TemperatureValue celsius={day.temperatureMaxCelsius} language={language} />,
              }}
            />
          </span>
          {details(day, language, t).map(([key, value]) => (value === null ? null : <span key={key}>{value}</span>))}
        </li>
      ))}
    </ol>
  );
}
